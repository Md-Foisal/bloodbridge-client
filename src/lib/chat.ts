// where the assistant shows, and the window event the phone menu uses to open it
const HIDDEN_ON = ["/login", "/register", "/funding"];
export const OPEN_CHAT_EVENT = "open-chat";
export const chatShownOn = (pathname: string) => !HIDDEN_ON.some((p) => pathname === p || pathname.startsWith(`${p}/`));
