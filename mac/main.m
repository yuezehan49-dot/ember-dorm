#import <Cocoa/Cocoa.h>
#import <WebKit/WebKit.h>

@interface GameDelegate : NSObject <NSApplicationDelegate, WKNavigationDelegate, WKScriptMessageHandler, NSWindowDelegate>
@property(nonatomic,strong) NSWindow *window;
@property(nonatomic,strong) WKWebView *view;
@property(nonatomic) BOOL smoke;
@property(nonatomic) BOOL testSaves;
@property(nonatomic,copy) NSString *smokeResult;
@end

@implementation GameDelegate
- (void)applicationDidFinishLaunching:(NSNotification *)n {
    self.testSaves = [NSProcessInfo.processInfo.arguments containsObject:@"--test-saves"];
    self.smoke = self.testSaves || [NSProcessInfo.processInfo.arguments containsObject:@"--smoke-test"];
    NSMenu *menu = [NSMenu new];
    NSMenu *game = [NSMenu new];
    [menu addItemWithTitle:@"余烬宿舍" action:nil keyEquivalent:@""].submenu = game;
    [game addItemWithTitle:@"关于余烬宿舍" action:@selector(orderFrontStandardAboutPanel:) keyEquivalent:@""];
    [game addItemWithTitle:@"隐藏" action:@selector(hide:) keyEquivalent:@"h"];
    [game addItemWithTitle:@"退出余烬宿舍" action:@selector(terminate:) keyEquivalent:@"q"];
    NSMenu *edit = [[NSMenu alloc] initWithTitle:@"编辑"];
    [menu addItemWithTitle:@"编辑" action:nil keyEquivalent:@""].submenu = edit;
    [edit addItemWithTitle:@"剪切" action:@selector(cut:) keyEquivalent:@"x"];
    [edit addItemWithTitle:@"复制" action:@selector(copy:) keyEquivalent:@"c"];
    [edit addItemWithTitle:@"粘贴" action:@selector(paste:) keyEquivalent:@"v"];
    [edit addItemWithTitle:@"全选" action:@selector(selectAll:) keyEquivalent:@"a"];
    NSMenu *win = [[NSMenu alloc] initWithTitle:@"窗口"];
    [menu addItemWithTitle:@"窗口" action:nil keyEquivalent:@""].submenu = win;
    [win addItemWithTitle:@"最小化" action:@selector(performMiniaturize:) keyEquivalent:@"m"];
    [win addItemWithTitle:@"关闭" action:@selector(performClose:) keyEquivalent:@"w"];
    [win addItemWithTitle:@"切换全屏" action:@selector(toggleFullScreen:) keyEquivalent:@"f"].keyEquivalentModifierMask = NSEventModifierFlagCommand | NSEventModifierFlagControl;
    NSApp.mainMenu = menu;

    NSRect screen = NSScreen.mainScreen.visibleFrame;
    CGFloat w = MIN(1280, MIN(screen.size.width*.94, (screen.size.height-50)*1.6));
    self.window = [[NSWindow alloc] initWithContentRect:NSMakeRect(0,0,w,w/1.6)
        styleMask:NSWindowStyleMaskTitled|NSWindowStyleMaskClosable|NSWindowStyleMaskMiniaturizable|NSWindowStyleMaskResizable
        backing:NSBackingStoreBuffered defer:NO];
    self.window.delegate=self;
    self.window.title = self.smoke ? @"余烬宿舍 · 临时测试（结束自动关闭）" : @"余烬宿舍";
    self.window.contentMinSize = NSMakeSize(880,550);
    self.window.contentAspectRatio = NSMakeSize(16,10);
    self.window.releasedWhenClosed = NO;
    self.window.appearance = [NSAppearance appearanceNamed:NSAppearanceNameDarkAqua];
    self.window.collectionBehavior = NSWindowCollectionBehaviorFullScreenPrimary;
    [self.window center];
    WKWebViewConfiguration *config = [WKWebViewConfiguration new];
    if (self.smoke) {
        // The UI test walks using animation frames. WebKit suspends them in a covered window.
        [self.window setContentSize:NSMakeSize(880,550)];
        [self.window setFrameTopLeftPoint:NSMakePoint(NSMaxX(screen)-880,NSMaxY(screen))];
        self.window.level = NSFloatingWindowLevel;
        if (@available(macOS 14.0, *)) config.preferences.inactiveSchedulingPolicy = WKInactiveSchedulingPolicyNone;
        config.websiteDataStore = WKWebsiteDataStore.nonPersistentDataStore;
        config.mediaTypesRequiringUserActionForPlayback = WKAudiovisualMediaTypeNone;
        if (self.testSaves) {
            // An offscreen WebKit view does not receive display refresh events.
            NSString *frames =
              @"window.silentSmoke=true;(()=>{let t=performance.now(),id=0;const queue=new Map();"
               "window.requestAnimationFrame=f=>{queue.set(++id,f);return id};window.cancelAnimationFrame=i=>queue.delete(i);"
               "window.stepFrames=()=>{const batch=[...queue.values()];queue.clear();t+=20;for(const f of batch)f(t)};})();";
            [config.userContentController addUserScript:[[WKUserScript alloc] initWithSource:frames injectionTime:WKUserScriptInjectionTimeAtDocumentStart forMainFrameOnly:YES]];
        }
    }
    [config.userContentController addScriptMessageHandler:self name:@"game"];
    self.view = [[WKWebView alloc] initWithFrame:self.window.contentView.bounds configuration:config];
    self.view.navigationDelegate = self;
    self.window.contentView = self.view;
    NSURL *url = [NSBundle.mainBundle URLForResource:@"game" withExtension:@"html"];
    if (!url) exit(2);
    [self.view loadFileURL:url allowingReadAccessToURL:url];
    if (!self.testSaves) {
        [self.window makeKeyAndOrderFront:nil];
        [self.window makeFirstResponder:self.view];
        [NSApp activateIgnoringOtherApps:YES];
    }
    if (self.smoke) dispatch_after(dispatch_time(DISPATCH_TIME_NOW, 65*NSEC_PER_SEC), dispatch_get_main_queue(), ^{
        NSLog(@"Smoke timeout. Window visible: %d", !!(self.window.occlusionState & NSWindowOcclusionStateVisible));
        exit(3);
    });
}
- (void)webView:(WKWebView *)web didFinishNavigation:(WKNavigation *)navigation {
    if (!self.smoke) return;
    if (self.smokeResult) {
        // A real reload discards the JS heap but keeps this window's isolated store.
        NSString *resume =
          @"window.silentSmoke=true;"
           "const el=s=>document.querySelector(s);"
           "const base='ember-dorm-save-v1', read=i=>JSON.parse(localStorage.getItem(base+(i===1?'':'-'+i)));"
           "const before=JSON.parse(sessionStorage.getItem('smoke-positions'));"
           "const shown=async name=>{const t=performance.now();while(!el('#prompt').textContent.includes(name)){"
           "if(performance.now()-t>3500)throw Error('Position after reload: '+name+' / '+el('#prompt').textContent);"
           "if(window.stepFrames)window.stepFrames();else await new Promise(r=>requestAnimationFrame(r))}};"
           "el('#continueBtn').click();await shown('宿舍小灶');"
           "for(const [i,name] of [[2,'铁皮衣柜'],[1,'对讲机']]){"
           "el('[data-ui=menu]').click();el('#modalActions button').click();"
           "document.querySelectorAll('[data-load]')[i-1].click();await shown(name);}"
           "window.saveBeforeQuit();"
           "if([1,2,3].some(i=>JSON.stringify(read(i).position)!==before[i-1]))throw Error('Position overwritten');"
           "if(read(1).power.crops?.[0]||read(2).power.crops[0].kind!=='greens'||read(3).power.crops[1].kind!=='herb')throw Error('Mixed crops');"
           "return before.join(' / ');";
        [web callAsyncJavaScript:resume arguments:@{} inFrame:nil inContentWorld:WKContentWorld.pageWorld completionHandler:^(id value,NSError *error){
            NSLog(@"Game smoke: %@ / three slots after reload: %@ %@",self.smokeResult,value,error?:@"");
            exit(error ? 4 : 0);
        }];
        return;
    }
    // These checks only run with the ephemeral WebKit store selected above.
    NSString *common =
      @"const el=s=>document.querySelector(s), click=s=>el(s).click();"
       "const trace=msg=>window.webkit.messageHandlers.game.postMessage(msg+' / '+document.visibilityState);"
       "document.addEventListener('visibilitychange',()=>trace('visibility changed'));"
       "window.addEventListener('error',e=>trace('JS error '+e.message+' line '+e.lineno));"
       "const press=key=>document.dispatchEvent(new KeyboardEvent('keydown',{key}));"
       "const E=window.DormEngine,store=DormSaves.open(()=>localStorage,'smoke-backup',E.hydrate);"
       "let field=E.create({power:'gate'});field.day=field.life.cycle=2;field.trips=3;field.life.rolls={roof:null,roof1:'boss',roof2:null};"
       "const doStep=(id,p)=>{const r=E.apply(field,id,p);if(!r.ok||!E.hydrate(r.state))throw Error('Field '+id);field=r.state};"
       "doStep('power','roof');E.D.receive(field,false,'axe',1,4);const target={zone:'roof',box:0,item:'axe',part:0};"
       "doStep('inspectBox',target);doStep('stow',target);store.save(field);doStep('retrieve',target);store.save(field);"
       "if(E.D.nextGear(field,'bag','axe').quality!==4)throw Error('Lost weapon quality');"
       "localStorage.setItem('smoke-backup','{');const back=DormSaves.open(()=>localStorage,'smoke-backup',E.hydrate);"
       "if(!back.recovered||E.S.stash(back.state,'roof',0).axe.n!==1)throw Error('Backup recovery');"
       "E.L.learn(field,{id:'bolt',q:0});doStep('enterRoom','roof1');doStep('cast',{slot:0});const wounded=field.duel.hp;"
       "doStep('enterRoom','roof2');doStep('enterRoom','roof1');if(field.duel?.hp!==wounded)throw Error('Patrol reset');"
       "trace('passed field storage, backup and patrol');"
       "window.silentSmoke=true;click('#settingsBtn');if(!el('[data-display=window]'))throw Error('Settings');press('Escape');"
       "click('#settingsBtn');const slider=el('#vol-fx');slider.value=37;slider.dispatchEvent(new Event('input'));"
       "if(GameAudio.volume('fx')!==37||GameAudio.volume('ambient')!==72)throw Error('Mix');"
       "click('[data-pref=keys]');click('[data-bind=bag]');press('m');if(!el('#bindStatus').innerText.includes('地图'))throw Error('Conflict');"
       "press('i');click('[data-bind=engage]');press('k');click('[data-pref=guide]');"
       "if(!el('.keyguide').innerText.includes('I')||!el('.keyguide').innerText.includes('K'))throw Error('Bindings guide');press('Escape');"
       "if(el('#helpBtn'))throw Error('Duplicate guide');click('#newBtn');click('#customize');click('#shuffle');click('#modalActions .primary');"
       "if(el('#creation').hidden||document.querySelectorAll('#creatorForm [data-power]').length!==3||el('#powerPick').getBoundingClientRect().top<el('#choices').getBoundingClientRect().bottom)throw Error('Draft');"
       "if(!el('[data-power=farm]'))click('#swapPowers');click('[data-power=farm]');"
       "click('[data-field=character][data-id=medic]');click('#swapPowers');click('#swapPowers');"
       "if(el('[data-power=farm]').getAttribute('aria-pressed')!=='true')throw Error('Choice lost');"
       "click('#startBtn');click('[data-write]');if(!el('.prologue'))throw Error('Opening');click('#modalActions .primary');if(!el('#draft').hidden||el('#game').hidden)throw Error('Unexpected second draft');press('g');press('1');press('Escape');"
       "press('b');if(!el('#modal').hidden)throw Error('Old binding');press('i');if(!el('.shelfTabs'))throw Error('New binding');press('i');"
       "const saved=()=>JSON.parse(localStorage.getItem('ember-dorm-save-v1'));"
       "if(saved().food!==5||saved().power.day!==1||el('#gift').hidden)throw Error('Farm');"
       "press('i');click('[data-wear=dress]');click('[data-part=coat][data-value=\"4\"]');if(saved().appearance.coat!==4)throw Error('Wardrobe');"
       "click('[data-tab=build]');if(document.querySelectorAll('[data-category]').length!==5||document.querySelectorAll('.recipe').length!==7)throw Error('Craft');press('Escape');"
       "const until=async (fn,timeout=6000)=>{const start=performance.now();while(!fn()){if(performance.now()-start>timeout)throw Error('Wait '+fn+' '+el('#prompt').textContent+' '+JSON.stringify(saved().position));if(window.stepFrames)window.stepFrames();else await new Promise(r=>requestAnimationFrame(r))}};"
       "const walk=async (x,y,name)=>{trace('walk '+name);const r=el('#scene').getBoundingClientRect();el('#scene').dispatchEvent(new MouseEvent('click',{clientX:r.left+x*r.width/640,clientY:r.top+y*r.height/400}));await until(()=>el('#prompt').textContent.includes(name))};"
       "trace('checking proximity');await until(()=>el('#prompt').textContent.includes('房门'));";
    NSString *play =
      @"click('[data-spot=cache1]');if(!el('#rummage').hidden)throw Error('Out of reach');"
       "await walk(431,189,'铁皮衣柜');click('[data-spot=cache1]');if(el('#rummage').hidden)throw Error('Near interaction');"
       "for(let n=1;n<=3;n++){press('1');await until(()=>saved().search.boxes.dorm_1.steps[0]===n||(n===3&&saved().food===6));if(saved().food!==(n===3?6:5))throw Error('Search '+n);const t=performance.now();await until(()=>performance.now()-t>220)}"
       "click('[data-collect]');await until(()=>saved().search.boxes.dorm_1.steps.every(n=>n===3));if(saved().water!==7||saved().search.boxes.dorm_0)throw Error('Sweep');"
       "press('Escape');if(el('[data-ui=journal]'))throw Error('Journal');trace('checking vitals and storage');if(!el('#bars').innerText.includes('饱食度')||!el('#bars').innerText.includes(saved().satiety+'%'))throw Error('Satiety');"
       "if(!el('#bars').innerText.includes('口渴度')||!el('#bars').innerText.includes(saved().thirst+'%'))throw Error('Thirst');"
       "const box=el('#scene').getBoundingClientRect(),locker=document.elementFromPoint(box.x+box.width*172/640,box.y+box.height*174/400).closest('[data-spot=cabinet]');"
       "if(!locker)throw Error('Cabinet hit area');await walk(192,217,'储物柜');locker.click();if(!el('#breakfast').hidden||!saved().counted||saved().breakfast.ticket!=='hidden')throw Error('Locker');"
       "if(document.querySelectorAll('[data-store=home] .slot').length!==38||document.querySelectorAll('[data-store=bag] .slot').length!==12||!el('.slot svg')||el('[data-store=bag]').getBoundingClientRect().right>el('[data-store=home]').getBoundingClientRect().left)throw Error('Inventory');"
       "const beforeDrink=saved();click('[data-slot=water]');click('[data-do=use]');"
       "if(saved().water!==beforeDrink.water-1||saved().food!==beforeDrink.food||saved().thirst>=beforeDrink.thirst)throw Error('Drink');"
       "const setQty=n=>{const input=el('[data-amount]');input.value=n;input.dispatchEvent(new Event('input'))};"
       "click('[data-store=home] [data-slot=food]');setQty(5);click('[data-do=pack]');if(saved().bag.food!==5)throw Error('Pack amount');"
       "click('[data-store=bag] [data-slot=food]');setQty(4);click('[data-do=unpack]');if(saved().bag.food!==1||saved().food!==5)throw Error('Deposit amount');"
       "click('[data-tab=shop]');click('[data-id=\"2\"][data-do=buy]');click('[data-tab=build]');click('[data-category=base]');click('[data-id=planter]');"
       "if(!saved().base.built.includes('planter')||window.DormVoices)throw Error('Building or audio');"
       "trace('checking travel');press('Escape');await walk(185,266,'工具桌');click('[data-spot=workbench]');click('[data-action=equip]');press('Escape');click('[data-ui=map]');if(document.querySelectorAll('[data-to]').length!==20)throw Error('Map');click('[data-to=hall]');"
       "const label=el('#place').innerText+' / '+JSON.parse(localStorage.getItem('ember-dorm-save-v1')).hp;"
       "const cells=[...document.querySelectorAll('#combatBooks .skillCell')];if(cells.length!==5||!el('[data-ui=sprint] svg'))throw Error('Skill slots');"
       "const first=cells[0].getBoundingClientRect(),last=cells[4].getBoundingClientRect();if(Math.abs(first.height-first.width)>1||first.left<el('[data-action=engage]').getBoundingClientRect().right||last.right>el('#dock').getBoundingClientRect().left)throw Error('Skill bar bounds');"
       "const alarm=el('#alarm').getBoundingClientRect();if(alarm.top<box.top+box.height*.875||alarm.bottom>box.bottom+1||alarm.right>el('#dock').getBoundingClientRect().left||el('#game kbd'))throw Error('Combat bar');"
       // The game pauses if another window takes focus. Resume via the same button as a player.
       "const resume=()=>{const b=el('#modalActions .primary');if(!el('#modal').hidden&&b?.textContent==='继续'&&!el('#alarm').hidden){trace('resuming paused fight');b.click()}};"
       "window.addEventListener('blur',resume);"
       "trace('checking body search');press('f');if(saved().duel?.ready)throw Error('Old combat key');press('k');if(!saved().duel?.ready)throw Error('Engage failed');"
       "window.dispatchEvent(new Event('blur'));if(!el('#modal').hidden)throw Error('Resume failed');"
       "try{await until(()=>saved().kills===1,22000)}catch(e){const s=saved();throw Error(JSON.stringify({hp:s.hp,duel:s.duel,threat:s.threat,weapon:s.weapon,zone:s.zone,warning:el('#warning').innerText,visible:document.visibilityState,focus:document.hasFocus(),count:s.kills}))}"
       "if(saved().bag.scrap||saved().search.bodies.length!==1)throw Error('Automatic loot');"
       "const fallenAt=performance.now();await until(()=>performance.now()-fallenAt>900);"
       "click('[data-spot=body1]');if(!el('.pockets'))throw Error('Missing corpse');"
       "press('1');press('1');await until(()=>!!el('.pockets .found'));press('1');if(saved().bag.scrap!==1)throw Error('Loot');press('Escape');"
       "const roomFood=saved().food;press('r');if(saved().zone!=='dorm'||saved().bag.food!==1||saved().food!==roomFood)throw Error('Return unloaded bag');"
       "await until(()=>el('#prompt').textContent.includes('房门'));await walk(192,217,'储物柜');press('i');click('[data-store=bag] [data-slot=food]');click('[data-do=unpack]');if(saved().food!==roomFood+1||saved().bag.food)throw Error('Manual deposit');const scrap=saved().scrap;click('[data-do=depositAll]');if(saved().scrap!==scrap+1||Object.values(saved().bag).some(Boolean)||!saved().equipped)throw Error('Deposit all');"
       "trace('checking workshop');click('[data-tab=workshop]');click('[data-job=repair]');if(saved().durability!==100||saved().scrap!==scrap)throw Error('Repair');"
       "click('[data-job=upgrade]');if(!saved().upgraded||saved().scrap!==scrap-2)throw Error('Upgrade');"
       "if(!el('[data-job=sweep]')||!el('[data-job=guard]')||!el('[data-job=quality]'))throw Error('Paths');"
       "trace('checking armor');click('[data-tab=shop]');click('[data-do=buy][data-id=\"4\"]');click('[data-tab=build]');click('[data-category=armor]');"
       "const bracers=saved().bracer||0;click('[data-armor=bracer][data-op=make]');if(saved().bracer!==bracers+1)throw Error('Craft bracer');press('Escape');press('i');click('[data-tab=outfit]');click('[data-wear=bracer]');click('[data-armor=bracer][data-op=wear][data-side=home]');"
       "if(saved().armor?.bracer!==100||saved().bracer!==bracers)throw Error('Armor');press('Escape');"
       "await walk(411,267,'对讲机');click('[data-spot=radio]');if(!el('.receiver'))throw Error('Receiver');click('[data-action=listenRadio]');click('[data-action=routes]');"
       "if(document.querySelectorAll('.station').length!==3||el('#modalContent').scrollWidth>el('#modalContent').clientWidth)throw Error('Tuner');"
       "press('Escape');press('Escape');press('Escape');click('#modalActions button:nth-child(2)');click('#tryBtn');click('#modalActions button:last-child');"
       "trace('checking pursuit');press('Escape');press('m');click('[data-to=hall]');press('q');"
       "if(!el('#skills [data-action=technique]').disabled)throw Error('Technique not queued');"
       "await until(()=>el('#enemyTitle').textContent.includes('46 / 62'));"
       "press(' ');if(el('#alarm').hidden||!el('#enemyTitle').textContent.includes('46 / 62'))throw Error('Dodge cleared threat');"
       "await until(()=>el('[data-action=dodge]').disabled);press('r');if(!el('#alarm').hidden)throw Error('Retreat');"
       "trace('checking audio');const sound=await GameAudio.check();if(sound.state!=='running'||!sound.hits||!sound.beats)throw Error(JSON.stringify(sound));"
       "press('Escape');click('#modalActions button:nth-child(2)');"
       "click('[data-display=full]');await until(()=>el('[data-display=full]').getAttribute('aria-pressed')==='true');"
       "click('[data-display=window]');await until(()=>el('[data-display=window]').getAttribute('aria-pressed')==='true');press('Escape');"
       "press('Escape');click('#modalActions button');click('#continueBtn');"
       "await until(()=>el('#prompt').textContent.includes('对讲机'));";
    NSString *saves =
      @"trace('checking slot isolation');"
       "const slots=()=>{click('[data-ui=menu]');click('#modalActions button');if(document.querySelectorAll('[data-write]').length!==3)throw Error('Save menu')};"
       "slots();document.querySelectorAll('[data-write]')[1].click();"
       "await walk(431,189,'铁皮衣柜');press('g');click('[data-cast=grow_greens]');press('Escape');"
       "slots();document.querySelectorAll('[data-write]')[2].click();"
       "await walk(282,227,'宿舍小灶');press('g');click('[data-cast=grow_herb]');press('Escape');"
       "slots();document.querySelectorAll('[data-write]')[0].click();"
       "if(!el('#modalContent').innerText.includes('覆盖'))throw Error('Missing overwrite confirmation');"
       "click('#modalActions button');press('Escape');window.saveBeforeQuit();"
       "const positions=['','-2','-3'].map(suffix=>JSON.stringify(JSON.parse(localStorage.getItem('ember-dorm-save-v1'+suffix)).position));"
       "if(new Set(positions).size!==3)throw Error('Duplicate position before reload');"
       "sessionStorage.setItem('smoke-positions',JSON.stringify(positions));"
       "const run=(s,id)=>{const a=E.apply(s,id);if(!a.ok)throw Error(id);return E.hydrate(a.state)};"
       "for(const late of [true,false]){let a=E.create({power:'rewind'});"
       "if(late){a.hour=17;a.position=saved().position;a=run(a,'wait')}"
       "a=run(a,'depart');a.hp=1;const r=run(a,'impact');"
       "if(r.dead||!r.power.day||(late?(r.hour!==17||r.position.x!==saved().position.x):(r.zone!=='hall'||r.hp<50)))throw Error('Rewind');}"
       "trace('passed one-hour rewind and early rescue');";
    NSString *test = [@[common, self.testSaves ? @"await walk(411,267,'对讲机');" : play, saves,
        self.testSaves ? @"return 'save checks';" : @"return JSON.stringify(sound)+' / '+label;"] componentsJoinedByString:@"\n"];
    [web callAsyncJavaScript:test arguments:@{} inFrame:nil inContentWorld:WKContentWorld.pageWorld completionHandler:^(id value,NSError *error){
        NSLog(@"Game smoke: %@ %@",value,error?:@"");
        if (error || (!self.testSaves && (![value containsString:@"四楼西廊"] || ![value hasSuffix:@"100"]))) exit(4);
        self.smokeResult=value;
        [web reload];
    }];
}
- (void)userContentController:(WKUserContentController *)controller didReceiveScriptMessage:(WKScriptMessage *)message {
    if (!message.frameInfo.mainFrame) return;
    if(self.smoke) NSLog(@"Game request %@",message.body);
    if ([message.body isEqual:@"quit"]) [NSApp terminate:nil];
    else if ([message.body isEqual:@"displayState"]) [self reportDisplay];
    else if ([message.body isEqual:@"fullscreen"] || [message.body isEqual:@"windowed"]) {
        BOOL full = (self.window.styleMask & NSWindowStyleMaskFullScreen) != 0;
        if (full != [message.body isEqual:@"fullscreen"]) [self.window toggleFullScreen:nil];
        else [self reportDisplay];
    }
}
- (void)reportDisplay {
    BOOL full = (self.window.styleMask & NSWindowStyleMaskFullScreen) != 0;
    if(self.smoke) NSLog(@"Display full: %d",full);
    [self.view evaluateJavaScript:full ? @"window.setWindowMode(true)" : @"window.setWindowMode(false)" completionHandler:nil];
}
- (void)windowDidEnterFullScreen:(NSNotification *)note { [self reportDisplay]; }
- (void)windowDidExitFullScreen:(NSNotification *)note { [self reportDisplay]; }
- (void)windowDidFailToEnterFullScreen:(NSWindow *)window { [self reportDisplay]; }
- (void)windowDidFailToExitFullScreen:(NSWindow *)window { [self reportDisplay];
}
- (NSApplicationTerminateReply)applicationShouldTerminate:(NSApplication *)app {
    if (self.smoke || !self.view) return NSTerminateNow;
    // WKWebView may not deliver pagehide when the application quits mid-stride.
    __block BOOL answered = NO;
    void (^finish)(void) = ^{
        if (answered) return;
        answered = YES;
        [app replyToApplicationShouldTerminate:YES];
    };
    [self.view evaluateJavaScript:@"window.saveBeforeQuit?.()" completionHandler:^(id value, NSError *error) {
        if (error) NSLog(@"Save on quit: %@", error);
        finish();
    }];
    dispatch_after(dispatch_time(DISPATCH_TIME_NOW, 2*NSEC_PER_SEC), dispatch_get_main_queue(), finish);
    return NSTerminateLater;
}
- (BOOL)applicationShouldTerminateAfterLastWindowClosed:(NSApplication *)app {
    if (self.smoke) { NSLog(@"Smoke interrupted by window close"); exit(5); }
    return YES;
}
@end

int main(int argc, const char **argv) {
    @autoreleasepool {
        NSApplication *app = NSApplication.sharedApplication;
        BOOL background = [NSProcessInfo.processInfo.arguments containsObject:@"--test-saves"];
        [app setActivationPolicy:background ? NSApplicationActivationPolicyProhibited : NSApplicationActivationPolicyRegular];
        GameDelegate *delegate = [GameDelegate new];
        app.delegate = delegate;
        [app run];
    }
    return 0;
}
