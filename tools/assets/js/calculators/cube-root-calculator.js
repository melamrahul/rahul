(()=>{'use strict';
function calculate(n){return Math.cbrt(n)}
function render(tool,root){root.innerHTML='<label class="field-label">Number<input id="cbrt-value" type="number" step="any" value="125"></label><p class="calc-help">Calculate the real cube root. Negative numbers are supported (for example, ∛−8 = −2).</p>'}
function run(tool,api){const n=Number(document.querySelector('#cbrt-value').value);if(!Number.isFinite(n))throw Error('Enter a valid finite number.');const r=calculate(n);api.showResult('CUBE ROOT\n∛'+n+' = '+Number(r.toPrecision(12)),'cube-root.txt','Cube root: '+Number(r.toPrecision(10)))}
window.RUVSCalculatorTools=window.RUVSCalculatorTools||{};window.RUVSCalculatorTools['cube-root-calculator']={render,run,_test:{calculate}};
})();