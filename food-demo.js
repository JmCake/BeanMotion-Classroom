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
  for (const [id, grams, density] of foodEquivalents) {
    $('#portion-'+id).textContent = Number((kcal*100/(grams*density)).toFixed(1));
  }
}
for (const control of $$('.energy-settings input,.energy-settings select')) control.addEventListener('input', showEnergy);
showEnergy();
