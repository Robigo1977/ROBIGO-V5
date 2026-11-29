import assert from "node:assert/strict";
import { chromium } from "playwright";
const base = "http://127.0.0.1:4173/review-admin";
const browser = await chromium.launch({ headless: true });
try {
  const page = await browser.newPage({ viewport: {width:390,height:844} });
  let recoveryRequests=0, updates=0, logins=0;
  await page.route("https://evrjuuxmmbrjkuioqrqd.supabase.co/**", async route => {
    const req=route.request(), url=new URL(req.url());
    const reply=(status,json)=>route.fulfill({status,json,headers:{"access-control-allow-origin":"*"}});
    if(url.pathname==="/auth/v1/recover"){
      assert.equal(url.searchParams.get("redirect_to"),"https://robigo.co.uk/review-admin");
      assert.equal(req.postDataJSON().email,"robigo.hun@gmail.com");
      recoveryRequests++; return reply(200,{});
    }
    if(url.pathname==="/auth/v1/user" && req.method()==="GET"){
      if(req.headers().authorization==="Bearer invalid-test-link") return reply(401,{message:"Expired"});
      return reply(200,{email:"robigo.hun@gmail.com"});
    }
    if(url.pathname==="/auth/v1/user" && req.method()==="PUT"){
      assert.equal(req.headers().authorization,"Bearer mock-recovery-token");
      assert.equal(req.postDataJSON().password,"Mock-only-password-29");
      updates++; return reply(200,{email:"robigo.hun@gmail.com"});
    }
    if(url.pathname==="/auth/v1/token"){
      logins++; return reply(200,{access_token:"mock-login-token",expires_in:3600,user:{email:"robigo.hun@gmail.com"}});
    }
    return reply(200,[]);
  });
  await page.goto(base);
  await page.getByRole("button",{name:"Forgot your password?"}).click();
  await page.getByRole("button",{name:"Send reset email"}).click();
  await page.getByText("Password reset email requested.",{exact:false}).waitFor();
  assert.equal(recoveryRequests,1);
  await page.goto("about:blank");
  await page.goto(base+"#type=recovery&access_token=invalid-test-link");
  await page.getByText("This reset link is invalid or expired.",{exact:false}).waitFor();
  await page.goto("about:blank");
  await page.goto(base+"#type=recovery&access_token=mock-recovery-token");
  await page.getByRole("heading",{name:"Set a new password"}).waitFor();
  await page.locator('input[name="password"]').fill("Mock-only-password-29");
  await page.locator('input[name="confirmPassword"]').fill("Wrong-confirmation");
  await page.getByRole("button",{name:"Save new password"}).click();
  await page.getByText("The passwords do not match.").waitFor();
  assert.equal(updates,0);
  await page.locator('input[name="confirmPassword"]').fill("Mock-only-password-29");
  await page.getByRole("button",{name:"Save new password"}).click();
  await page.getByText("Password updated. Sign in with your new password.").waitFor();
  assert.equal(updates,1);
  assert.equal(new URL(page.url()).hash,"");
  await page.locator('input[name="password"]').fill("Mock-only-password-29");
  await page.getByRole("button",{name:"Sign in",exact:true}).click();
  await page.getByRole("heading",{name:"Pending reviews"}).waitFor();
  assert.equal(logins,1);
  assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),true);
  console.log("PASS: password reset request, invalid link, confirmation mismatch, password update, login, mobile layout; all auth calls mocked.");
} finally { await browser.close(); }
