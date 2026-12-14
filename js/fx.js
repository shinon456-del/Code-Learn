/* CodeLearn: tiny bootstrap. (Old style-switcher choice is cleared so nobody stays on a removed theme.) */
(function(){
  "use strict";
  try { localStorage.removeItem("codelearn.theme"); } catch(e){}

  /* Code Quest: stop quick taps from crediting or skipping the wrong floor.
     While an attack is playing, ignore the tower map and "Change tower".
     Ignore a second tap on "Climb to next floor". */
  var attackUntil = 0, climbUntil = 0;
  function hit(e, sel){ return e.target.closest && e.target.closest(sel); }
  document.addEventListener("click", function(e){
    var now = Date.now();
    if (hit(e, "#atk")) attackUntil = now + 2500;
    else if (hit(e, "#map, #chg") && now < attackUntil) e.stopPropagation();
    else if (hit(e, "#up")) {
      if (now < climbUntil) e.stopPropagation();
      else { climbUntil = now + 1200; attackUntil = 0; }
    }
  }, true);
  document.addEventListener("keydown", function(e){
    if (e.key === "Enter" && (e.ctrlKey || e.metaKey) && e.target.id === "ed") attackUntil = Date.now() + 2500;
  }, true);
})();
