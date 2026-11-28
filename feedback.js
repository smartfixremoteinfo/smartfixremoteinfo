/* Customer feedback pictures + Feedback buttons.
   Put pictures in the "feedback" folder and list their file names below. */
try{
(function(){
  var FEEDBACK_IMAGES = [
    "whatsapp-feedback",
    "google-reviews-1",
    "google-reviews-2",
    "windows-fix"
  ];
  var EXTS = [".jpg",".jpeg",".png",".webp",".JPG",".PNG"];
  var FOLDER = "feedback/";
  var block=document.getElementById("proofBlock"),grid=document.getElementById("proofGrid");
  var lb=document.getElementById("lightbox"),lbImg=document.getElementById("lbImg");
  if(!block||!grid||!lb)return;
  var shown=[],idx=0;
  var slots=FEEDBACK_IMAGES.map(function(name){
    var b=document.createElement("button");b.type="button";b.className="proof-item";b.hidden=true;b.setAttribute("aria-label","View customer feedback picture");
    var t=document.createElement("img");t.alt="Customer feedback screenshot";t.loading="lazy";
    b.appendChild(t);grid.appendChild(b);
    return {name:name,src:"",btn:b,img:t,ok:false};
  });
  function refresh(){
    shown=[];
    slots.forEach(function(sl){
      if(sl.ok){var n=shown.length;shown.push(sl.src);sl.btn.onclick=function(){openLb(n);};}
    });
    block.hidden=shown.length===0;
  }
  slots.forEach(function(sl){
    var k=0;
    (function tryNext(){
      if(k>=EXTS.length)return;
      var path=FOLDER+sl.name+EXTS[k++],im=new Image();
      im.onload=function(){sl.ok=true;sl.src=path;sl.img.src=path;sl.btn.hidden=false;refresh();};
      im.onerror=tryNext;
      im.src=path;
    })();
  });
  function openLb(i){idx=i;lbImg.src=shown[idx];lb.classList.add("open");document.body.style.overflow="hidden";}
  function closeLb(){lb.classList.remove("open");document.body.style.overflow="";}
  function step(d){idx=(idx+d+shown.length)%shown.length;lbImg.src=shown[idx];}
  document.getElementById("lbClose").addEventListener("click",closeLb);
  document.getElementById("lbPrev").addEventListener("click",function(){step(-1);});
  document.getElementById("lbNext").addEventListener("click",function(){step(1);});
  lb.addEventListener("click",function(e){if(e.target===lb)closeLb();});
  document.addEventListener("keydown",function(e){
    if(!lb.classList.contains("open"))return;
    if(e.key==="Escape")closeLb();else if(e.key==="ArrowLeft")step(-1);else if(e.key==="ArrowRight")step(1);
  });
})();
(function(){
  var sec=document.getElementById("customers");if(!sec)return;
  function go(e){
    e.preventDefault();
    var nl=document.getElementById("navLinks");if(nl)nl.classList.remove("open");
    var mb=document.getElementById("menuBtn");if(mb)mb.setAttribute("aria-expanded","false");
    function align(){
      var nav=document.querySelector(".navbar"),off=(nav?nav.offsetHeight:70)+8;
      var y=sec.getBoundingClientRect().top+(window.pageYOffset||document.documentElement.scrollTop)-off;
      document.documentElement.style.scrollBehavior="auto";window.scrollTo(0,Math.max(0,y));
    }
    align();setTimeout(align,250);setTimeout(align,700);
    setTimeout(function(){document.documentElement.style.scrollBehavior="";},1000);
  }
  var links=document.querySelectorAll("a[href='#customers']");
  for(var i=0;i<links.length;i++)links[i].addEventListener("click",go);
})();
}catch(err){if(window.console)console.error("Feedback features error:",err);}
