// Field guide, part 3: islands 9-12.
export const C = [
{ // 9 Crane Crew
name: 'Builder’s Bay|工程湾',
story: 'The tower needs its last beam, but the crane leans. Balance it and reeve the cable.|高楼只差最后一根梁，吊车却歪了。配平吊车，穿好钢缆。',
machine: 'Tower crane|塔式起重机',
parts: {
frame: 'Mast and jib|塔身和吊臂|The tall tower and the long arm.|高高的塔身和长长的臂。',
counter: 'Counterweights|配重块|Heavy blocks behind the tower that balance the load.|塔后的重块，用来平衡吊物。',
motor: 'Hoist motor|起升马达|Winds the cable.|卷动钢缆。',
drum: 'Cable drum|卷筒|Stores wound cable.|收放钢缆。',
topwheel: 'Jib pulley|臂端滑轮|Turns the cable downwards at the tip.|在臂端让钢缆向下。',
hook: 'Hook and beam|吊钩和钢梁|The load being lifted.|要吊起的重物。',
rope: 'Steel cable|钢缆|Strong wire rope.|坚韧的钢丝绳。' },
notes: [
'Turning effect = force × distance from the pivot.|力矩＝力×到支点的距离。',
'A crane balances when both sides turn equally hard.|两侧力矩相等，吊车就平衡。',
'Moving a load further out makes it harder to hold.|重物离塔越远，越难稳住。',
'Real cranes have alarms that stop unsafe lifts.|真实吊车有报警装置，阻止危险起吊。',
'Tower cranes can climb as the building grows.|塔吊能随着楼层升高而“爬升”。' ],
words: ['counterweight|配重|weight added for balance|用来平衡的重量', 'jib|吊臂|the arm of a crane|起重机的臂', 'moment|力矩|turning effect of a force|力使物体转动的效果'],
quiz: [
'A 2-block load hangs 3 m out. Counterweights sit 2 m back. How many blocks balance it?|2块重的货物离塔3米，配重在塔后2米。几块能平衡？|3|3块|2|2块|6|6块|2 × 3 = 3 × 2.|2×3＝3×2。',
'The load slides further out. The crane…|货物往外移，吊车…|tends to tip toward the load more|更容易向货物一侧倾|stays exactly the same|完全不变|gets lighter|变轻|Longer arm, bigger turning effect.|力臂变长，力矩变大。',
'Where do counterweights go?|配重应放在哪里？|on the opposite side from the load|与货物相反的一侧|on the hook|吊钩上|in the cab seat|驾驶座上|They must turn the crane the other way.|它们要提供反方向的力矩。' ],
design: 'The beam weighs 2 blocks, 2.4 m out. Counterweights sit 1.2 m back. Make the crane balance.|钢梁重2块，离塔2.4米。配重在塔后1.2米。让吊车平衡。|Load × reach = counterweight × arm.|货重×吊距＝配重×力臂。',
faults: {
nocounter: 'The crane leans badly toward the beam.|吊车严重向钢梁一侧倾斜。|Stack the counterweights back on|把配重块装回去|Lift the beam higher|把梁吊得更高|Shorten the mast|缩短塔身|Nothing balances the load’s turning effect.|没有东西抵消货物的力矩。',
ropeoff: 'The drum turns but the beam stays on the ground.|卷筒在转，钢梁还在地上。|Reeve the cable over the jib pulley|把钢缆穿过臂端滑轮|Add more counterweight|再加配重|Honk the horn|按喇叭|The cable must run from drum to hook.|钢缆必须从卷筒通到吊钩。' },
real: 'Seesaws, bottle openers and wheelbarrows are levers too.|跷跷板、开瓶器和独轮车也是杠杆。',
tryit: 'Balance a ruler on a pencil with coins at different distances.|把尺子架在铅笔上，两边放硬币，调整距离使它平衡。'
},
{ // 10 Star Port
name: 'Starlight Port|星光港',
story: 'The station is calling but the dish points at the wrong star. Rebuild its aiming gear.|空间站在呼叫，天线却指错了星星。重装瞄准齿轮。',
machine: 'Worm-gear dish aimer|蜗杆天线转台',
parts: {
frame: 'Antenna base|天线底座|A steady mount.|稳固的支架。',
motor: 'Aiming motor|瞄准马达|Spins the worm.|带动蜗杆。',
worm: 'Worm|蜗杆|A screw-like shaft that pushes one tooth per turn.|螺纹状的轴，每转一圈推动一个齿。',
wormwheel: 'Worm wheel|蜗轮|30 teeth, so it needs 30 motor turns for one circle.|30个齿，马达转30圈它才转一圈。',
dish: 'Radio dish|射电天线|Collects and focuses radio signals.|收集并聚焦无线电信号。' },
notes: [
'A worm drive gives a very big speed reduction in a small space.|蜗杆传动在很小的空间里实现很大的减速。',
'Many worm drives are hard to turn backwards, which helps hold a position.|许多蜗杆传动很难反向转动，有利于保持位置。',
'A curved dish reflects signals to one focus point.|抛物面把信号反射到一个焦点。',
'Radio signals travel at the speed of light.|无线电信号以光速传播。',
'Tracking antennas turn slowly to follow spacecraft across the sky.|跟踪天线缓慢转动，追随天空中的航天器。' ],
words: ['worm|蜗杆|a thread that drives a gear|驱动齿轮的螺旋轴', 'reduction|减速|trading speed for turning force|用转速换力矩', 'focus|焦点|where reflected signals meet|反射信号汇聚处'],
quiz: [
'A one-start worm drives a 40-tooth wheel. Motor turns per wheel turn?|单头蜗杆带40齿蜗轮，蜗轮转一圈马达转几圈？|40|40圈|4|4圈|1|1圈|One tooth per worm turn.|蜗杆每圈推一个齿。',
'Why is a dish curved?|天线为什么是弯的？|to gather signals to one point|把信号汇聚到一点|to hold rainwater|接雨水|to look like a bowl of soup|像汤碗|Its shape reflects them to the focus.|形状让信号反射到焦点。',
'A wheel has 30 teeth. One worm turn moves the dish…|蜗轮30齿，蜗杆转一圈天线转…|12°|12度|30°|30度|90°|90度|360 ÷ 30 = 12.|360÷30＝12。' ],
design: 'In 2 motor turns the dish must swing exactly {goal}°. Pick the worm wheel.|马达转2圈，天线要正好转{goal}度。选蜗轮。|Angle = 360° × motor turns ÷ wheel teeth.|角度＝360°×马达圈数÷蜗轮齿数。',
faults: {
wormgap: 'The worm spins freely and the dish never moves.|蜗杆空转，天线不动。|Lower the wheel until it meshes with the worm|把蜗轮调到和蜗杆啮合|Point the base at the Moon|把底座对准月亮|Add a bigger antenna tip|加大天线头|No contact, no drive.|不接触就没有传动。',
bigwheel: 'The dish turns too slowly and loses the station.|天线转得太慢，跟丢了空间站。|Fit the 30-tooth wheel|换回30齿蜗轮|Fit a 90-tooth wheel|换90齿蜗轮|Remove the dish|拆掉天线|Twice the teeth means half the speed.|齿数加倍，转速减半。' },
real: 'Guitar tuning pegs use worm gears to hold string tension.|吉他弦钮用蜗杆传动保持琴弦张力。',
tryit: 'Twist a screw against a cardboard circle with notches and count turns per notch.|用螺丝的螺纹拨动带缺口的纸板圆，数几圈走一个缺口。'
},
{ // 11 Sky Lift
name: 'Snowpeak Tower|雪峰高塔',
story: 'The mountain lift is jerky and unsafe. Balance it and check the brake.|雪山电梯一顿一顿，很不安全。配平它并检查制动器。',
machine: 'Counterweight lift|配重电梯',
parts: {
frame: 'Lift shaft|电梯井|Guide rails keep the cabin straight.|导轨让轿厢走直。',
motor: 'Hoist motor|曳引马达|Turns the sheave.|带动曳引轮。',
sheave: 'Traction sheave|曳引轮|A grooved wheel that grips the cables.|带槽的轮子，靠摩擦带动钢缆。',
brake: 'Safety brake|安全制动器|Holds the wheel when the lift stops.|停层时抱住轮子。',
cabin: 'Passenger cabin|轿厢|Carries the riders.|载乘客。',
counter: 'Counterweight|对重|Balances the cabin so the motor works less.|平衡轿厢，让马达省力。',
rope: 'Lift cables|钢缆|Join cabin and counterweight over the sheave.|绕过曳引轮连接轿厢和对重。' },
notes: [
'The counterweight is often the cabin’s weight plus about half the full load.|对重通常等于轿厢重量加约一半额定载重。',
'When the cabin goes up, the counterweight goes down.|轿厢上升时，对重下降。',
'Real lifts have several independent safety devices, not just one cable.|真实电梯有多重独立安全装置，不只靠一根钢缆。',
'Lift cables are made of many steel wires twisted together.|电梯钢缆由许多钢丝绞合而成。',
'Doors will not open unless the cabin is at a floor.|轿厢没到楼层时，门不会打开。' ],
words: ['sheave|曳引轮|a pulley wheel for cables|走钢缆的轮子', 'counterweight|对重|weight that balances the cabin|平衡轿厢的重块', 'brake|制动器|a part that stops or holds motion|让运动停住的装置'],
quiz: [
'Why is there a counterweight?|为什么要对重？|so the motor handles only the difference|让马达只需承担重量差|to make the lift heavier for fun|好玩所以变重|to play a tune|播放音乐|Balanced weights cancel out.|平衡的重量互相抵消。',
'Cabin 4, riders 4. Which counterweight keeps the biggest difference smallest?|轿厢重4，乘客4。哪个对重让最大重量差最小？|6|6|4|4|8|8|Empty: 4 vs 6 gives 2. Full: 8 vs 6 gives 2.|空载差2，满载也差2。',
'What holds a stopped lift?|停层后靠什么固定电梯？|the brake|制动器|the passengers|乘客|the light|电灯|The brake grips when the motor is off.|马达断电时制动器抱紧。' ],
design: 'The cabin weighs 4 and riders up to 4. Pick the counterweight that keeps the motor’s worst job smallest.|轿厢重4，乘客最多4。选对重，让马达最吃力时尽量轻松。|Compare empty and full cabins with the counterweight.|分别比较空载、满载时与对重的差。',
faults: {
nocounter: 'The motor groans as if lifting a lorry.|马达吱嘎作响，像在吊卡车。|Hang the counterweight back on|把对重挂回去|Remove the doors|拆掉门|Add more buttons|多装按钮|Without it the motor lifts the whole cabin.|没有对重，马达要提起整个轿厢。',
nobrake: 'The cabin creeps when it should be still.|该停住时轿厢却在慢慢滑。|Refit the safety brake|装回安全制动器|Speed up the motor|让马达更快|Shorten the shaft|缩短井道|Unequal weights move the wheel unless something holds it.|两边重量不等时，没东西抱住轮子就会动。' },
real: 'Cable cars and drawbridges also use counterweights.|缆车和吊桥也用配重。',
tryit: 'Hang two cups of coins over a smooth bar with string and feel how the difference matters.|用绳子把两杯硬币挂在光滑横杆两边，感受重量差的作用。'
},
{ // 12 Wonder Wheel
name: 'Twinkle Fair|闪亮游乐园',
story: 'The big wheel is dark and the cabins tip. Fix the drive and seat the riders fairly.|摩天轮停了，座舱还会翻。修好传动，合理安排座位。',
machine: 'Wheel drive and cabins|摩天轮传动与座舱',
parts: {
frame: 'A-frame stand|人字支架|Holds the main axle high.|把主轴高高架起。',
motor: 'Drive motor|驱动马达|Turns the small gear.|带动小齿轮。',
drive: 'Drive gear|驱动齿轮|10 teeth that push the big rim.|10个齿推动大轮圈。',
rim: 'Toothed rim|带齿轮圈|40 teeth: four motor turns make one ride circle.|40个齿：马达转4圈，大轮转1圈。',
hubpins: 'Cabin pivots|座舱吊轴|Let each cabin swing freely.|让每个座舱自由摆动。',
cabins: 'Six cabins|六个座舱|Hang from their pivots and stay upright.|挂在吊轴下，保持直立。' },
notes: [
'Each cabin hangs from a pivot, so gravity keeps it upright.|座舱挂在吊轴上，重力让它保持直立。',
'Some real wheels are driven by rubber tyres pressing on the rim.|有些真实摩天轮靠橡胶轮胎压住轮圈驱动。',
'Operators load cabins around the wheel to keep it balanced.|工作人员分散安排乘客，让摩天轮保持平衡。',
'The first big Ferris wheel was built for the 1893 Chicago World’s Fair.|第一座大型摩天轮建于1893年芝加哥世界博览会。',
'At the top you are no heavier, but you feel a little lighter while moving in a circle.|在最高处体重没变，但做圆周运动时感觉稍轻。' ],
words: ['pivot|支点|a point something swings on|物体摆动的支撑点', 'balance|平衡|turning effects cancel|力矩相互抵消', 'rim|轮圈|the outer ring of a wheel|轮子的外圈'],
quiz: [
'A 10-tooth gear drives a 40-tooth rim. Motor turns for one circle?|10齿带40齿轮圈，转一圈马达转几圈？|4|4圈|40|40圈|10|10圈|40 ÷ 10 = 4.|40÷10＝4。',
'Why do cabins stay upright?|座舱为什么保持直立？|they pivot and gravity pulls them down|能摆动，重力把它拉正|they are glued|被胶水粘住|the motor holds each one|马达逐个扶着|The pivot lets the cabin hang.|吊轴让座舱自然下垂。',
'Two equal riders balance best when they sit…|两位体重相同的乘客怎样坐最平衡？|in opposite cabins|相对的两个座舱|side by side|相邻座舱|in the same cabin|同一个座舱|Opposite turning effects cancel.|相反方向的力矩抵消。' ],
design: 'In 2 motor turns the wheel must turn exactly {goal}°. Pick the drive gear.|马达转2圈，摩天轮要正好转{goal}度。选驱动齿轮。|Angle = 720° × drive teeth ÷ 40.|角度＝720°×驱动齿数÷40。',
faults: {
stuckpivot: 'The cabins roll over with the wheel!|座舱跟着大轮翻了过去！|Free the cabin pivots|让座舱吊轴自由转动|Tie the riders tighter|把乘客绑紧|Spin faster|转快一点|A stuck pivot turns the cabin with the rim.|卡死的吊轴会让座舱随轮圈旋转。',
drivegap: 'The motor buzzes but the big wheel does not move.|马达嗡嗡响，大轮不动。|Slide the rim gear down to mesh|把轮圈调下来啮合|Add more lights|多加彩灯|Sell more tickets|多卖票|The small gear must touch the rim.|小齿轮必须和轮圈啮合。' },
real: 'Cranes, turntables and telescopes also use big gear rings.|起重机、转盘和望远镜也用大齿圈。',
tryit: 'Hang a paper cup on a pin from a paper plate and turn the plate. Watch the cup.|用大头针把纸杯挂在纸盘上，转动纸盘观察杯子。'
},
]
