'use strict';
// Portion sizes and energy densities match src/components/FoodEnergy.tsx.
const foodEquivalents = [
  ['ice-cream',5,207], ['strawberry',12,32], ['banana',10,89]
];
function showEnergy() {
  const seconds = Number($('#energy-time').value);
  const weight = Number($('#energy-weight').value);
  const kcal = ClubRules.estimateCaloriesKcal($('#energy-mode').value, seconds, weight);
  $('#sec-value').textContent = seconds + ' 秒';
  $('#kg-value').textContent = weight + ' kg';
  $('#kcal-value').textContent = kcal;
  const intensity = ClubRules.MODE_METADATA[$('#energy-mode').value].metValue;
  $('#energy-formula').textContent = intensity+' × '+weight+' × ('+seconds+' / 3600) ≈ '+kcal+' kcal';
  const portions = foodEquivalents.map(([id,grams,density])=>({id,count:kcal*100/(grams*density)}));
  const perTick = Math.max(1,Math.ceil(Math.max(...portions.map(food=>food.count))/4));
  for (const {id,count} of portions) {
    $('#portion-'+id).textContent = Number(count.toFixed(1));
    const meter = document.querySelector('[data-food-meter="'+id+'"]');
    if (meter) {
      const total = Math.min(100,count/(4*perTick)*100);
      meter.style.setProperty('--fill',total+'%');
    }
  }
  const scale = $('#portion-scale');
  if (scale) {
    const berries = portions.find(food=>food.id==='strawberry');
    scale.textContent = kcal+' 千卡 ÷ 每颗 3.84 千卡 ≈ '+Number(berries.count.toFixed(1))+' 颗草莓　·　每格 '+perTick+' 份';
  }
}
for (const control of $$('.energy-settings input,.energy-settings select')) control.addEventListener('input', showEnergy);
showEnergy();
