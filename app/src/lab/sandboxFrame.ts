export interface FrameOutcome { ran: boolean; message: string | null }

const DOC_HEAD =
  '<!doctype html><html><head><meta charset="utf-8"><style>body{font:15px/22px system-ui,sans-serif;margin:12px;color:#0D1B1C}ul{margin:0;padding-left:20px}li{margin:0 0 8px}</style><script>window.alert=function(m){parent.postMessage({taintline:\'alert\',message:String(m)},\'*\')};</script></head><body><ul id="list"></ul><script>document.getElementById(\'list\').innerHTML=';
const DOC_TAIL = '.join(\'\');</script></body></html>';

export function renderGuestbook(frame: HTMLIFrameElement, entriesHtml: string[], timeoutMs = 800): Promise<FrameOutcome> {
  return new Promise<FrameOutcome>((resolve) => {
    let done = false;
    const finish = (outcome: FrameOutcome) => {
      if (done) return;
      done = true;
      window.removeEventListener('message', onMessage);
      frame.removeEventListener('load', onLoad);
      resolve(outcome);
    };
    const onMessage = (event: MessageEvent) => {
      if (event.source === frame.contentWindow && event.data?.taintline === 'alert') {
        finish({ ran: true, message: String(event.data.message) });
      }
    };
    const onLoad = () => {
      setTimeout(() => finish({ ran: false, message: null }), timeoutMs);
    };
    window.addEventListener('message', onMessage);
    frame.addEventListener('load', onLoad);
    const entries = JSON.stringify(entriesHtml).replace(/</g, '\\u003c');
    frame.srcdoc = DOC_HEAD + entries + DOC_TAIL;
  });
}
