(()=>{'use strict';
function calculate(n){if(n<0)throw Error('A real square root requires a non-negative number.');return Math.sqrt(n)}
function render(tool,root){root.innerHTML='<label class="field-label">Number<input id="sqrt-value" type="number" min="0" step="any" value="144"></label><p class="calc-help">Calculate the principal (non-negative) square root of a number.</p>'}
function run(tool,api){const n=Number(document.querySelector('#sqrt-value').value);if(!Number.isFinite(n)||n<0)throw Error('Enter a valid non-negative number.');const r=calculate(n);api.showResult('SQUARE ROOT\n√'+n+' = '+Number(r.toPrecision(12)),'square-root.txt','Square root: '+Number(r.toPrecision(10)))}
window.RuvsCalculatorTools=window.RuvsCalculatorTools||{};window.RuvsCalculatorTools['square-root-calculator']={render,run,_test:{calculate}};
})();