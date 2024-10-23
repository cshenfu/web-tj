export const checkLogIsOpen = () => {
  console.log('sssssffffff',process.env.NODE_ENV);
  if (process.env.NODE_ENV == 'production') {
    (function noDebugger() {
      function testDebugger() {
        var d = new Date();
        sessionStorage.clear()
        debugger;
        if (new Date() - d > 10) {
          window.location.replace("about:blank");
          document.body.innerHTML = '<div style="color:red;font-size:18px;margin:20px">年轻人，不要太好奇</div>';
          window.location.replace("about:blank");
          return true;
        }
        return false;
      }

      function start() {
        while (testDebugger()) {
          testDebugger();
        }
      }

      if (!testDebugger()) {
        window.onblur = function () {
          setTimeout(function () {
            start();
          }, 500);
        };
      } else {
        start();
      }
    })();
  }
}