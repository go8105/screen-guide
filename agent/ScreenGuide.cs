// Windows native messaging host and CLI. Built with the installed .NET Framework compiler.
using System;
using System.Collections;
using System.Collections.Generic;
using System.Diagnostics;
using System.IO;
using System.IO.Pipes;
using System.Linq;
using System.Security.AccessControl;
using System.Security.Cryptography;
using System.Security.Principal;
using System.Text;
using System.Threading;
using System.Threading.Tasks;
using System.Web.Script.Serialization;
using Microsoft.Win32;

internal static class ScreenGuide
{
    const string HostName = "com.screen_guide.bridge";
    const int MaxBytes = 65536;
    const int GuideSeconds = 900;
    static readonly UTF8Encoding Utf8 = new UTF8Encoding(false, true);
    static readonly string Root = Path.GetFullPath(Path.Combine(AppDomain.CurrentDomain.BaseDirectory, ".."));
    static readonly string ExtensionId = ReadExtensionId();
    static readonly string PipeName = "screen-guide-" + ExtensionId + "-" + WindowsIdentity.GetCurrent().User.Value;
    static readonly object Gate = new object();
    static readonly Dictionary<string, Session> Sessions = new Dictionary<string, Session>();
    static readonly Dictionary<string, Job> Jobs = new Dictionary<string, Job>();
    static JavaScriptSerializer Json() { return new JavaScriptSerializer { MaxJsonLength = MaxBytes, RecursionLimit = 20 }; }
    static Dictionary<string, object> D(params object[] pairs)
    {
        var result = new Dictionary<string, object>();
        for (int i = 0; i < pairs.Length; i += 2) result[(string)pairs[i]] = pairs[i + 1];
        return result;
    }
    static Dictionary<string, object> Obj(object value)
    {
        var result = value as Dictionary<string, object>;
        if (result == null) throw new ArgumentException("JSON 객체가 필요합니다.");
        return result;
    }
    static string S(Dictionary<string, object> value, string key, int max, bool required = true)
    {
        object raw;
        if (!value.TryGetValue(key, out raw) && !required) return "";
        if (!(raw is string) || ((string)raw).Length > max || (required && String.IsNullOrWhiteSpace((string)raw))) throw new ArgumentException(key + " 형식이 올바르지 않습니다.");
        return ((string)raw).Trim();
    }
    static string ReadExtensionId()
    {
        var manifest = Obj(Json().DeserializeObject(File.ReadAllText(Path.Combine(Root, "extension", "manifest.json"), Utf8)));
        byte[] hash;
        using (var sha = SHA256.Create()) hash = sha.ComputeHash(Convert.FromBase64String(S(manifest, "key", 4096)));
        return String.Concat(hash.Take(16).SelectMany(b => new[] { (char)('a' + (b >> 4)), (char)('a' + (b & 15)) }));
    }
    sealed class Session { internal string Url, Title, Document; internal DateTime Seen; }
    sealed class Job
    {
        internal string Session, Url, Document, State = "queued";
        internal Dictionary<string, object> Command, Result;
        internal DateTime Created, Expires;
    }
    static Dictionary<string, object> Target(object raw)
    {
        var value = Obj(raw);
        var keys = new[] { "selector", "text", "point" }.Where(value.ContainsKey).ToArray();
        if (keys.Length != 1) throw new ArgumentException("대상은 selector, text, point 중 하나로 지정하세요.");
        if (keys[0] != "point") return D(keys[0], S(value, keys[0], 1000));
        var point = Obj(value["point"]);
        var output = D();
        foreach (string axis in new[] { "x", "y" })
        {
            object coordinate;
            if (!point.TryGetValue(axis, out coordinate) || !(coordinate is int || coordinate is long || coordinate is double || coordinate is decimal)) throw new ArgumentException("지점 좌표는 0~1 숫자로 지정하세요.");
            double number = Convert.ToDouble(coordinate);
            if (Double.IsNaN(number) || Double.IsInfinity(number) || number < 0 || number > 1) throw new ArgumentException("지점 좌표는 0~1 범위여야 합니다.");
            output[axis] = number;
        }
        return D("point", output);
    }
    static Dictionary<string, object> Validate(object raw, bool asStep = false)
    {
        var value = Obj(raw);
        string action = S(value, "action", 20);
        if (!asStep && (action == "stop" || action == "hide")) return D("action", action);
        if (!asStep && action == "inspect") return D("action", action, "filter", S(value, "filter", 100, false));
        if (!asStep && action == "guide")
        {
            object rawSteps;
            var steps = value.TryGetValue("steps", out rawSteps) ? rawSteps as object[] : null;
            if (steps == null || steps.Length < 1 || steps.Length > 30) throw new ArgumentException("안내 단계는 1~30개여야 합니다.");
            return D("action", action, "steps", steps.Select(step => Validate(step, true)).ToArray());
        }
        if (action != "point" && action != "click" && action != "drag") throw new ArgumentException("지원하지 않는 동작입니다.");
        var command = D("action", action, "label", S(value, "label", 200, false));
        foreach (string key in action == "drag" ? new[] { "from", "to" } : new[] { "target" })
        {
            object target;
            if (!value.TryGetValue(key, out target)) throw new ArgumentException(key + " 대상이 필요합니다.");
            command[key] = Target(target);
        }
        if (value.ContainsKey("waitFor"))
        {
            if (S(value, "waitFor", 20) != "click" || action == "drag" || Obj(command["target"]).ContainsKey("point")) throw new ArgumentException("실제 요소의 클릭만 기다릴 수 있습니다.");
            command["waitFor"] = "click";
        }
        return command;
    }
    static void Done(Job job, bool ok, object value)
    {
        job.State = "done";
        job.Result = ok ? D("ok", true, "data", value) : D("ok", false, "error", value);
    }
    static void Revoke(string session)
    {
        Sessions.Remove(session);
        foreach (var job in Jobs.Values.Where(item => item.Session == session && item.State != "done"))
            if ((string)job.Command["action"] == "hide") Done(job, true, D("message", "안내 닫힘"));
            else Done(job, false, "페이지 안내 연결이 해제되었습니다.");
    }
    static object Handle(Dictionary<string, object> request, bool fromChrome)
    {
        lock (Gate)
        {
            var now = DateTime.UtcNow;
            // ponytail: Chrome background timers can be throttled to one minute. Explicit revoke is immediate.
            foreach (string session in Sessions.Where(item => (now - item.Value.Seen).TotalSeconds > 180).Select(item => item.Key).ToArray()) Revoke(session);
            foreach (string id in Jobs.Where(item => (now - item.Value.Created).TotalSeconds > GuideSeconds + 180).Select(item => item.Key).ToArray()) Jobs.Remove(id);
            foreach (var job in Jobs.Values.Where(item => item.State == "queued" && now > item.Expires)) Done(job, false, "안내 요청이 만료되었습니다.");
            string type = S(request, "type", 20);
            if (fromChrome)
            {
                if (type == "ping") return D("ok", true, "version", "0.3.0");
                if (type != "poll" && type != "ack" && type != "revoke") throw new ArgumentException("허용되지 않은 확장 요청입니다.");
                string session = S(request, "session", 100);
                if (!session.StartsWith(ExtensionId + ":", StringComparison.Ordinal)) throw new ArgumentException("확장 세션이 일치하지 않습니다.");
                if (type == "revoke") { Revoke(session); return D("ok", true); }
                if (type == "poll")
                {
                    var page = Obj(request["page"]);
                    string url = S(page, "url", 2048), document = S(request, "document", 100);
                    Uri parsed;
                    if (!Uri.TryCreate(url, UriKind.Absolute, out parsed) || (parsed.Scheme != "https" && parsed.Scheme != "http" && !(parsed.Scheme == "chrome-extension" && parsed.Host == ExtensionId))) throw new ArgumentException("지원하지 않는 페이지입니다.");
                    url = parsed.GetLeftPart(UriPartial.Path);
                    Session previous;
                    if (Sessions.TryGetValue(session, out previous) && previous.Document != document) Revoke(session);
                    if (!Sessions.ContainsKey(session) && Sessions.Count >= 16) throw new ArgumentException("연결할 수 있는 페이지 수를 초과했습니다.");
                    Sessions[session] = new Session { Url = url, Title = S(page, "title", 200, false), Document = document, Seen = now };
                    foreach (var entry in Jobs.Where(item => item.Value.Session == session && item.Value.State == "queued").ToArray())
                    {
                        var job = entry.Value;
                        if (job.Document != document || job.Url != url) { Done(job, false, "페이지가 바뀌어 이전 안내를 취소했습니다."); continue; }
                        object ready;
                        if (request.TryGetValue("ready", out ready) && ready is bool && (bool)ready || new[] { "inspect", "stop", "hide" }.Contains((string)job.Command["action"]))
                        { job.State = "delivered"; return D("ok", true, "job", D("id", entry.Key, "command", job.Command)); }
                    }
                    return D("ok", true, "job", null);
                }
                Job ackJob;
                string ackId = S(request, "id", 100);
                if (!Jobs.TryGetValue(ackId, out ackJob) || ackJob.Session != session || ackJob.State != "delivered") throw new ArgumentException("실행 중인 요청이 아닙니다.");
                var result = Obj(request["result"]);
                object success;
                if (!result.TryGetValue("ok", out success) || !(success is bool)) throw new ArgumentException("결과 형식이 올바르지 않습니다.");
                ackJob.State = "done"; ackJob.Result = result;
                return D("ok", true);
            }
            if (type == "status") return D("ok", true, "version", "0.3.0", "sessions", Sessions.Select(item => D("id", item.Key, "url", item.Value.Url, "title", item.Value.Title)).ToArray());
            if (type == "command")
            {
                var command = Validate(request["command"]);
                string session = S(request, "session", 100, false);
                if (session == "")
                {
                    if (Sessions.Count != 1) throw new ArgumentException("안내 연결된 페이지가 하나여야 합니다. status 후 --session을 지정하세요.");
                    session = Sessions.Keys.Single();
                }
                Session page;
                if (!Sessions.TryGetValue(session, out page)) throw new ArgumentException("페이지 연결을 찾을 수 없습니다. 확장 아이콘에서 이 탭을 AI 에이전트에 연결하세요.");
                if (Jobs.Count >= 100) throw new ArgumentException("요청이 많습니다. 잠시 후 다시 시도하세요.");
                string id = Guid.NewGuid().ToString("N");
                Jobs[id] = new Job { Session = session, Url = page.Url, Document = page.Document, Command = command, Created = now, Expires = now.AddSeconds((string)command["action"] == "guide" ? 135 : 25) };
                return D("ok", true, "id", id);
            }
            if (type == "result")
            {
                Job job;
                if (!Jobs.TryGetValue(S(request, "id", 100), out job)) throw new ArgumentException("안내 요청을 찾을 수 없습니다.");
                return D("ok", true, "state", job.State, "result", job.Result);
            }
            throw new ArgumentException("허용되지 않은 로컬 요청입니다.");
        }
    }
    static object SafeHandle(Dictionary<string, object> request, bool chrome)
    {
        try { return Handle(request, chrome); }
        catch (Exception error) { return D("ok", false, "error", error.Message); }
    }
    static byte[] ReadFrame(Stream stream, bool timed)
    {
        byte[] header = ReadExactly(stream, 4, timed, true);
        if (header == null) return null;
        uint length = BitConverter.ToUInt32(header, 0);
        if (length == 0 || length > MaxBytes) throw new InvalidDataException("메시지 크기 제한을 초과했습니다.");
        return ReadExactly(stream, (int)length, timed, false);
    }
    static byte[] ReadExactly(Stream stream, int length, bool timed, bool eof)
    {
        var result = new byte[length];
        for (int offset = 0; offset < length;)
        {
            int count;
            if (timed)
            {
                var task = stream.ReadAsync(result, offset, length - offset);
                if (!task.Wait(3000)) throw new TimeoutException("로컬 요청 시간이 지났습니다.");
                count = task.Result;
            }
            else count = stream.Read(result, offset, length - offset);
            if (count == 0) { if (offset == 0 && eof) return null; throw new EndOfStreamException(); }
            offset += count;
        }
        return result;
    }
    static void WriteFrame(Stream stream, object message)
    {
        byte[] payload = Utf8.GetBytes(Json().Serialize(message));
        if (payload.Length > MaxBytes) throw new InvalidDataException("응답이 너무 큽니다. inspect --filter를 사용하세요.");
        byte[] header = BitConverter.GetBytes(payload.Length);
        stream.Write(header, 0, 4); stream.Write(payload, 0, payload.Length); stream.Flush();
    }
    static PipeSecurity UserPipeSecurity()
    {
        var security = new PipeSecurity();
        security.SetAccessRuleProtection(true, false);
        security.AddAccessRule(new PipeAccessRule(new SecurityIdentifier(WellKnownSidType.NetworkSid, null), PipeAccessRights.FullControl, AccessControlType.Deny));
        security.AddAccessRule(new PipeAccessRule(WindowsIdentity.GetCurrent().User, PipeAccessRights.FullControl, AccessControlType.Allow));
        return security;
    }
    static void Listen()
    {
        for (;;)
        {
            try
            {
                using (var pipe = new NamedPipeServerStream(PipeName, PipeDirection.InOut, 1, PipeTransmissionMode.Byte, PipeOptions.Asynchronous, MaxBytes, MaxBytes, UserPipeSecurity()))
                {
                    pipe.WaitForConnection();
                    var data = ReadFrame(pipe, true);
                    if (data != null) WriteFrame(pipe, SafeHandle(Obj(Json().DeserializeObject(Utf8.GetString(data))), false));
                }
            }
            catch (Exception) { Thread.Sleep(100); }
        }
    }
    static void Native(string origin)
    {
        if (origin != "chrome-extension://" + ExtensionId + "/") throw new ArgumentException("허용된 확장만 연결할 수 있습니다.");
        using (var singleton = new Mutex(false, "Local\\ScreenGuide-" + PipeName))
        {
        bool held;
        try { held = singleton.WaitOne(0); } catch (AbandonedMutexException) { held = true; }
        if (!held) throw new InvalidOperationException("다른 Chrome 프로필의 Screen Guide 연결을 먼저 닫으세요.");
        try {
        var thread = new Thread(Listen) { IsBackground = true }; thread.Start();
        using (var input = Console.OpenStandardInput())
        using (var output = Console.OpenStandardOutput())
        {
            byte[] data;
            while ((data = ReadFrame(input, false)) != null)
            {
                var request = Obj(Json().DeserializeObject(Utf8.GetString(data)));
                object result = SafeHandle(request, true);
                object requestId;
                if (request.TryGetValue("requestId", out requestId)) Obj(result)["requestId"] = requestId;
                WriteFrame(output, result);
            }
        }
        } finally { singleton.ReleaseMutex(); }
        }
    }
    static Dictionary<string, object> Local(object message)
    {
        using (var pipe = new NamedPipeClientStream(".", PipeName, PipeDirection.InOut, PipeOptions.Asynchronous))
        {
            try { pipe.Connect(2000); }
            catch (TimeoutException) { throw new InvalidOperationException("Chrome 확장 아이콘에서 ‘이 탭을 AI 에이전트에 연결’을 누르세요. 연결 도구는 install-native.cmd로 한 번 등록합니다."); }
            WriteFrame(pipe, message);
            var response = Obj(Json().DeserializeObject(Utf8.GetString(ReadFrame(pipe, true))));
            object success;
            if (!response.TryGetValue("ok", out success) || !(success is bool) || !(bool)success) throw new InvalidOperationException(S(response, "error", 1000));
            return response;
        }
    }
    static void Install(bool remove)
    {
        string manifestPath = Path.Combine(AppDomain.CurrentDomain.BaseDirectory, HostName + ".json");
        string registryPath = @"Software\Google\Chrome\NativeMessagingHosts\" + HostName;
        if (remove)
        {
            using (var key = Registry.CurrentUser.OpenSubKey(registryPath))
                if (key == null || !String.Equals(key.GetValue("") as string, manifestPath, StringComparison.OrdinalIgnoreCase)) throw new InvalidOperationException("이 폴더에서 등록한 연결 도구가 아닙니다. 기존 등록은 변경하지 않았습니다.");
            Registry.CurrentUser.DeleteSubKey(registryPath);
            Console.WriteLine("현재 사용자 계정의 Screen Guide 연결 등록을 해제했습니다.");
            return;
        }
        var manifest = D("name", HostName, "description", "Screen Guide per-user local helper", "path", Process.GetCurrentProcess().MainModule.FileName, "type", "stdio", "allowed_origins", new[] { "chrome-extension://" + ExtensionId + "/" });
        File.WriteAllText(manifestPath, Json().Serialize(manifest), new UTF8Encoding(false));
        using (var key = Registry.CurrentUser.CreateSubKey(registryPath)) key.SetValue("", manifestPath, RegistryValueKind.String);
        Console.WriteLine("등록 완료: 현재 Windows 사용자 계정만 적용됩니다. 관리자 권한은 필요하지 않습니다.\n이 폴더를 이동하지 마세요. Chrome 확장 아이콘에서 ‘이 탭을 AI 에이전트에 연결’을 누르세요.\n확장 ID: " + ExtensionId);
    }
    static object Cli(string[] args)
    {
        string action = args[0], session = "";
        var options = new Dictionary<string, string>();
        string file = null;
        for (int i = 1; i < args.Length; i++)
        {
            if (!args[i].StartsWith("--") && action == "run" && file == null) { file = args[i]; continue; }
            if (!args[i].StartsWith("--") || i + 1 >= args.Length) throw new ArgumentException("옵션 이름과 값을 확인하세요.");
            string key = args[i].Substring(2);
            if (options.ContainsKey(key)) throw new ArgumentException("중복 옵션: " + key);
            options[key] = args[++i];
        }
        if (options.ContainsKey("session")) { session = options["session"]; options.Remove("session"); }
        if (action == "status") { if (options.Count != 0) throw new ArgumentException("status 옵션을 확인하세요."); return Local(D("type", "status")); }
        Dictionary<string, object> command;
        if (action == "run")
        {
            if (file == null || new FileInfo(file).Length > 32768) throw new ArgumentException("32KB 이내 안내 JSON 파일을 지정하세요.");
            command = Validate(Json().DeserializeObject(File.ReadAllText(file, Utf8)));
        }
        else
        {
            command = D("action", action);
            if (options.ContainsKey("label")) { command["label"] = options["label"]; options.Remove("label"); }
            if (action == "inspect") { command["filter"] = options.ContainsKey("filter") ? options["filter"] : ""; options.Remove("filter"); }
            if (action == "point" || action == "click") command["target"] = CliTarget(options, "");
            if (action == "drag") { command["from"] = CliTarget(options, "from-"); command["to"] = CliTarget(options, "to-"); }
            command = Validate(command);
        }
        if (options.Count != 0) throw new ArgumentException("알 수 없는 옵션: " + options.Keys.First());
        string id = (string)Local(D("type", "command", "session", session, "command", command))["id"];
        DateTime deadline = DateTime.UtcNow.AddSeconds((string)command["action"] == "guide" ? GuideSeconds : 30);
        while (DateTime.UtcNow < deadline)
        {
            var response = Local(D("type", "result", "id", id));
            if ((string)response["state"] == "done")
            {
                var result = Obj(response["result"]);
                if (!(bool)result["ok"]) throw new InvalidOperationException(S(result, "error", 1000));
                object data; return result.TryGetValue("data", out data) ? data : D("message", "완료");
            }
            Thread.Sleep(250);
        }
        throw new TimeoutException("안내 응답 시간이 지났습니다. 페이지에서 Esc로 멈출 수 있습니다.");
    }
    static object CliTarget(Dictionary<string, string> options, string prefix)
    {
        var result = D();
        foreach (string kind in new[] { "text", "selector", "point" })
        {
            string value;
            if (!options.TryGetValue(prefix + kind, out value)) continue;
            options.Remove(prefix + kind);
            if (kind == "point")
            {
                var pair = value.Split(',');
                if (pair.Length != 2) throw new ArgumentException("point는 x,y 비율로 지정하세요. 예: 0.65,0.55");
                result[kind] = D("x", Double.Parse(pair[0], System.Globalization.CultureInfo.InvariantCulture), "y", Double.Parse(pair[1], System.Globalization.CultureInfo.InvariantCulture));
            }
            else result[kind] = value;
        }
        return result;
    }
    public static int Main(string[] args)
    {
        bool native = args.Length > 0 && args[0].StartsWith("chrome-extension://", StringComparison.Ordinal);
        try
        {
            if (native) { Native(args[0]); return 0; }
            Console.OutputEncoding = new UTF8Encoding(false);
            if (args.Length == 0 || args[0] == "help" || args[0] == "--help")
            {
                Console.WriteLine("Screen Guide 0.3.0 beta (Windows)\ninstall | uninstall | status | inspect --filter TEXT\npoint/click --text TEXT or --selector CSS or --point 0.5,0.5\ndrag --from-selector CSS --to-point 0.65,0.55\nrun GUIDE.json | stop | hide\n--session ID selects a connected page. Click and drag are visual demonstrations only."); return 0;
            }
            if (args[0] == "install" || args[0] == "uninstall") { Install(args[0] == "uninstall"); return 0; }
            if (args[0] == "extension-id") { Console.WriteLine(ExtensionId); return 0; }
            Console.WriteLine(Json().Serialize(Cli(args))); return 0;
        }
        catch (Exception error)
        {
            if (!native) Console.Error.WriteLine(error.Message);
            return 1;
        }
    }
}
