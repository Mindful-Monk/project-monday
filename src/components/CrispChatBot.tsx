import Script from "next/script";


const CrispChatBot = () => {
  return (
    <div>
         <Script
        id='crisp-widget'
        strategy='afterInteractive'
        dangerouslySetInnerHTML={{
          __html: `
      window.$crisp=[];
      window.CRISP_WEBSITE_ID="dacc208f-c400-439c-9be5-c304c61186e3";
      (function(){
        const d = document;
        const s = d.createElement("script");
        s.src = "https://client.crisp.chat/l.js";
        s.async = 1;
        d.getElementsByTagName("head")[0].appendChild(s);
      })();`,
        }}
      />

    </div>
  )
}

export default CrispChatBot