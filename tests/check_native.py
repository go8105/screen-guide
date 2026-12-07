"""Native framing + per-user pipe + real CLI round-trip. Does not register a host or modify the registry."""
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path
import base64
import json
import shutil
import tempfile
import uuid
import struct
import subprocess
import sys
import time

root = Path(sys.argv[1]).resolve() if len(sys.argv) > 1 else Path(__file__).resolve().parents[1]
isolated = tempfile.TemporaryDirectory(prefix="screen-guide-native-test-")
test_root = Path(isolated.name)
(test_root / "agent").mkdir()
(test_root / "extension").mkdir()
shutil.copyfile(root / "agent/ScreenGuide.exe", test_root / "agent/ScreenGuide.exe")
manifest = {"key": base64.b64encode(b"screen-guide-test-" + uuid.uuid4().bytes).decode()}
(test_root / "extension/manifest.json").write_text(json.dumps(manifest), encoding="utf-8")
root = test_root
exe = root / "agent/ScreenGuide.exe"
hidden = subprocess.CREATE_NO_WINDOW
extension = subprocess.check_output([str(exe), "extension-id"], creationflags=hidden).decode().strip()
origin = f"chrome-extension://{extension}/"
host = subprocess.Popen([str(exe), origin], stdin=subprocess.PIPE, stdout=subprocess.PIPE, stderr=subprocess.PIPE, creationflags=hidden)
reader = ThreadPoolExecutor(max_workers=1)

def read_frame():
    header = host.stdout.read(4)
    assert len(header) == 4, "Native host exited: " + host.stderr.read().decode("utf-8", "replace")
    length, = struct.unpack("<I", header)
    assert 0 < length <= 65536
    return json.loads(host.stdout.read(length))

def exchange(value):
    payload = json.dumps(value, ensure_ascii=False).encode()
    host.stdin.write(struct.pack("<I", len(payload)) + payload)
    host.stdin.flush()
    return reader.submit(read_frame).result(timeout=6)

def cli(*args):
    return subprocess.run([str(exe), *args], capture_output=True, timeout=8, creationflags=hidden)

session = extension + ":101"
page = {"type": "poll", "session": session, "document": "document-1", "page": {"url": "https://nextcarbon.net/work-order?private=remove#secret", "title": "nextcarbon.net"}, "ready": True}
try:
    assert exchange({"type": "ping", "requestId": "test"})["requestId"] == "test"
    assert not exchange({"type": "command", "command": {"action": "stop"}})["ok"], "Chrome should not submit CLI commands"
    assert not exchange({**page, "session": "other:101"})["ok"]
    assert exchange(page)["job"] is None
    status = cli("status")
    assert status.returncode == 0, status.stderr.decode("utf-8", "replace")
    listed = json.loads(status.stdout)["sessions"]
    assert listed[0]["url"] == "https://nextcarbon.net/work-order"
    assert listed[0]["id"] == session
    time.sleep(21)
    assert json.loads(cli("status").stdout)["sessions"], "Background tab was revoked after only 20 seconds"
    inspecting = subprocess.Popen([str(exe), "inspect", "--filter", "생산"], stdout=subprocess.PIPE, stderr=subprocess.PIPE, creationflags=hidden)
    deadline = time.monotonic() + 5
    inspection = None
    while time.monotonic() < deadline and not inspection:
        inspection = exchange({**page, "ready": False}).get("job")
        if not inspection:
            time.sleep(.05)
    assert inspection and inspection["command"]["action"] == "inspect", "Read-only inspection blocked by active guide"
    assert exchange({"type": "ack", "session": session, "id": inspection["id"], "result": {"ok": True, "data": {"elements": []}}})["ok"]
    assert inspecting.communicate(timeout=5)[0] and inspecting.returncode == 0
    pending = subprocess.Popen([str(exe), "drag", "--from-selector", "#helper", "--to-point", "0.65,0.55", "--label", "드래그 시연"], stdout=subprocess.PIPE, stderr=subprocess.PIPE, creationflags=hidden)
    deadline = time.monotonic() + 5
    job = None
    while time.monotonic() < deadline and not job:
        job = exchange(page).get("job")
        if not job:
            time.sleep(.05)
    assert job, "CLI command was not delivered"
    assert job["command"]["to"]["point"] == {"x": .65, "y": .55}
    assert exchange(page)["job"] is None, "Duplicate delivery"
    assert not exchange({"type": "ack", "session": extension + ":wrong", "id": job["id"], "result": {"ok": True}})["ok"]
    assert exchange({"type": "ack", "session": session, "id": job["id"], "result": {"ok": True, "data": {"message": "시연 완료"}}})["ok"]
    stdout, stderr = pending.communicate(timeout=5)
    assert pending.returncode == 0, stderr.decode("utf-8", "replace")
    assert json.loads(stdout)["message"] == "시연 완료"
    assert cli("drag", "--from-text", "a", "--to-point", "1.1,0.5").returncode == 1
    assert cli("point", "--text", "a", "--selector", "#b").returncode == 1
    assert cli("eval").returncode == 1
    assert exchange({"type": "revoke", "session": session})["ok"]
    assert json.loads(cli("status").stdout)["sessions"] == []
    print("PASS: native framing, extension origin, per-user pipe, CLI round-trip, background >20s, inspect while busy, point validation, query removal, revocation")
finally:
    host.stdin.close()
    try:
        host.wait(timeout=3)
    except subprocess.TimeoutExpired:
        host.kill(); host.wait(timeout=3)
    reader.shutdown(wait=True)

denied = subprocess.run([str(exe), "chrome-extension://untrusted/"], input=b"", capture_output=True, timeout=5, creationflags=hidden)
assert denied.returncode == 1
print("PASS: unregistered extension origin rejected; no registry registration performed")

isolated.cleanup()
