const byId = (id) => document.getElementById(id);
async function api(path, body) {
  const token = await window.Clerk.session.getToken();
  const response = await fetch(
    "https://satr-cloud.ahmedmansour20251.workers.dev/" + path,
    {
      method: path === "account" ? "GET" : "POST",
      headers: {
        Authorization: "Bearer " + token,
        ...(body ? { "Content-Type": "audio/wav" } : {}),
      },
      body,
    },
  );
  if (!response.ok) throw new Error("Request failed");
  return response.json();
}
async function run(button, action) {
  button.disabled = true;
  byId("message").textContent = "جارٍ التحميل… · Loading…";
  try {
    await action();
    byId("message").textContent = "";
  } catch {
    byId("message").textContent =
      "تعذّر إتمام طلبك. حاول مرة أخرى. · Request failed. Please try again.";
  } finally {
    button.disabled = false;
  }
}
async function init() {
  if (!window.Clerk) return;
  await window.Clerk.load();
  if (!window.Clerk.session) return;
  byId("sign-in").hidden = true;
  const account = await api("account");
  byId("message").textContent = "تم تسجيل الدخول · Signed in";
  byId("pilot").hidden = !account.pilot;
  byId("checkout").hidden = !account.sandbox;
  byId("checkout").onclick = () =>
    run(byId("checkout"), async () => {
      const { url } = await api("checkout");
      if (new URL(url).protocol !== "https:") throw new Error();
      location.assign(url);
    });
  byId("send").onclick = () => {
    const file = byId("clip").files[0];
    if (!file || file.size > 1920044) {
      byId("message").textContent =
        "اختر ملف WAV لا تتجاوز مدته دقيقة واحدة · Choose a WAV under 60 seconds.";
      return;
    }
    run(byId("send"), async () => {
      byId("result").textContent = (await api("transcribe", file)).text;
    });
  };
}
init().catch(
  () =>
    (byId("message").textContent =
      "تعذّر فتح الحساب الآن. حاول بعد قليل. · Account temporarily unavailable."),
);
