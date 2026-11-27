import { chromium } from 'file:///C:/Users/alexz/AppData/Local/npm-cache/_npx/e41f203b7505f1fb/node_modules/playwright/index.mjs';
import fs from 'node:fs/promises';
import assert from 'node:assert/strict';
const browser=await chromium.launch({executablePath:'C:/Program Files/Google/Chrome/Application/chrome.exe',headless:true});
const errors=[];
const records=[];
for(const [label,width,height] of [['desktop',1280,920],['tablet',768,1024],['mobile',390,1040],['compact',320,1080]]){
  const page=await browser.newPage({viewport:{width,height},deviceScaleFactor:2});
  page.on('pageerror',error=>errors.push(error.message));
  for(const view of ['routing','reserve','operations']){
    await page.goto('http://127.0.0.1:5173/mockups/payments/index.html?capture='+view+'#'+view);
    await page.waitForSelector('#workspace h1');
    await page.evaluate(async()=>{await document.fonts.ready;document.activeElement?.blur();});
    await page.waitForTimeout(100);
    const overflow=await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth+1);
    assert.equal(overflow,false,label+' '+view+' horizontal overflow');
    assert.ok(await page.locator('.app-footer').evaluate(e=>e.getBoundingClientRect().bottom<=innerHeight+1),label+' '+view+' disclosure footer fits');
    if(view!=='operations'){
      const geometry=await page.locator('.route-board').evaluate(board=>{
        const bounds=board.getBoundingClientRect();
        const nodes=[...board.querySelectorAll('.provider-node')];
        const paths=[...board.querySelectorAll('.route-lines path')];
        const last=nodes.at(-1).getBoundingClientRect();
        return {inside:last.bottom<=bounds.bottom+1,anchors:nodes.every((node,index)=>{
          const target=node.getBoundingClientRect(),point=paths[index].getPointAtLength(paths[index].getTotalLength());
          return Math.abs(point.x+bounds.left-target.left)<1&&Math.abs(point.y+bounds.top-target.top-target.height/2)<1;
        })};
      });
      assert.ok(geometry.inside,label+' '+view+' all provider cards fit above the legend');
      assert.ok(geometry.anchors,label+' '+view+' all connectors meet their cards');
    }else{
      assert.ok(await page.locator('.ledger').evaluate(ledger=>{
        const bounds=ledger.getBoundingClientRect();
        return [...ledger.querySelectorAll('tbody td:last-child')].every(cell=>cell.getBoundingClientRect().right<=bounds.right+1);
      }),label+' ledger status column fits');
    }
    if(view!=='operations') assert.equal(await page.locator('.provider-node.selected .provider-title strong').textContent(),view==='reserve'?'Провайдер B':'Провайдер A');
    await page.screenshot({path:'artifacts/product-payments-'+view+(label==='desktop'?'':'-'+label)+'.png'});
    records.push({view,label,width,height,horizontalOverflow:overflow,title:await page.title()});
  }
  await page.close();
}
assert.equal(errors.length,0);
await fs.writeFile('.impeccable/review/payments-product-captures.json',JSON.stringify({records,errors,geometryChecks:{providerCards:'pass at all routing profiles',routeAnchors:'pass at all routing profiles',ledgerStatuses:'pass at all operations profiles'}},null,2)+'\n','utf8');
console.log(JSON.stringify({captures:records.length,errors}));
await browser.close();
