import test from 'node:test';
import assert from 'node:assert/strict';
import { getWalletCardDesign } from './walletMeta';

test('resolves all 9 DompetKit brand designs with exact palette and logo assets', () => {
  const bca = getWalletCardDesign('BCA');
  assert.equal(bca.brandKey, 'bca');
  assert.equal(bca.primaryColor, '#185BAA');
  assert.equal(bca.secondaryColor, '#0C356A');
  assert.equal(bca.network, 'mastercard');
  assert.equal(bca.logoSrc, '/assets/brands/bca.png');

  const jago = getWalletCardDesign('Bank Jago');
  assert.equal(jago.brandKey, 'jago');
  assert.equal(jago.primaryColor, '#FFAC00');
  assert.equal(jago.ink, '#2C1D18');
  assert.equal(jago.network, 'visa');
  assert.equal(jago.logoSrc, '/assets/brands/jago.png');

  const seabank = getWalletCardDesign('Seabank');
  assert.equal(seabank.brandKey, 'seabank');
  assert.equal(seabank.primaryColor, '#EB6910');
  assert.equal(seabank.network, 'gpn');
  assert.equal(seabank.logoSrc, '/assets/brands/seabank.png');

  const cimb = getWalletCardDesign('CIMB Niaga');
  assert.equal(cimb.brandKey, 'cimbniaga');
  assert.equal(cimb.primaryColor, '#EB1C24');
  assert.equal(cimb.network, 'mastercard');
  assert.equal(cimb.logoSrc, '/assets/brands/cimb.png');

  const superbank = getWalletCardDesign('Superbank');
  assert.equal(superbank.brandKey, 'superbank');
  assert.equal(superbank.primaryColor, '#B2EE21');
  assert.equal(superbank.ink, '#0E2C33');
  assert.equal(superbank.network, 'visa');
  assert.equal(superbank.logoSrc, '/assets/brands/superbank.png');

  const gopay = getWalletCardDesign('GoPay');
  assert.equal(gopay.brandKey, 'gopay');
  assert.equal(gopay.primaryColor, '#00AED6');
  assert.equal(gopay.network, 'qris');
  assert.equal(gopay.logoSrc, '/assets/brands/gopay.png');

  const ovo = getWalletCardDesign('OVO');
  assert.equal(ovo.brandKey, 'ovo');
  assert.equal(ovo.primaryColor, '#5827D8');
  assert.equal(ovo.logoSrc, '/assets/brands/ovo.png');

  const shopeepay = getWalletCardDesign('ShopeePay');
  assert.equal(shopeepay.brandKey, 'shopeepay');
  assert.equal(shopeepay.primaryColor, '#ED4D2D');
  assert.equal(shopeepay.logoSrc, '/assets/brands/shopeepay.png');

  const cash = getWalletCardDesign('Cash');
  assert.equal(cash.brandKey, 'cash');
  assert.equal(cash.primaryColor, '#0F6B4E');
  assert.equal(cash.network, 'idr');
  assert.equal(getWalletCardDesign('Uang Tunai').brandKey, 'cash');
});

test('handles custom unknown wallet names deterministically', () => {
  const custom1 = getWalletCardDesign('Mandiri Utama');
  const custom2 = getWalletCardDesign('Mandiri Utama');
  assert.equal(custom1.brandKey, 'generic');
  assert.equal(custom1.short, 'MU');
  assert.equal(custom1.background, custom2.background);
});
