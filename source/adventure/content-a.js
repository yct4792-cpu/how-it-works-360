// Field guide, part 1: islands 0-4. Lines are 'English|中文'. Quiz answers list the correct one first.
export const A = [
{ // 0 Panda Rally
name: 'Panda Speedway|熊猫赛车场',
story: 'The race car will not leave the pit. Find the lost cogs and rebuild its gearbox.|赛车开不出维修站了。找回丢失的齿轮，把变速箱装好。',
machine: 'Speed gearbox|增速齿轮箱',
parts: {
frame: 'Gear board|齿轮底板|Holds every axle at a fixed spacing.|把每根轮轴固定在正确的距离上。',
motor: 'Motor|马达|Turns electrical energy into turning motion.|把电能变成转动。',
driver: 'Driver gear|主动齿轮|24 teeth. It sits on the motor and pushes the next gear.|24个齿。装在马达上，推动下一个齿轮。',
pinion: 'Small gear|小齿轮|12 teeth. It turns twice while the big gear turns once.|12个齿。大齿轮转一圈，它转两圈。',
wheel: 'Race wheel|赛车轮|Shares an axle with the small gear, so both turn together.|和小齿轮同轴，所以一起转。' },
notes: [
'When two gears touch, they turn in opposite directions.|两个齿轮直接啮合时，转动方向相反。',
'A small gear driven by a big gear spins faster but pushes with less turning force.|大齿轮带动小齿轮，小齿轮转得更快，但力矩更小。',
'Bicycles change gears to trade speed for climbing force.|自行车换挡，是在速度和爬坡力量之间做取舍。',
'A wheel travels one circumference for every turn, if it does not slip.|不打滑时，轮子每转一圈前进一个周长。',
'Gear teeth must be the same size to mesh.|齿轮的齿大小相同，才能互相啮合。' ],
words: ['gear ratio|传动比|how many times one gear turns for another|一个齿轮相对另一个转多少圈', 'axle|轮轴|a rod a wheel turns around|轮子绕着转的杆', 'mesh|啮合|teeth fitting into gaps|轮齿嵌进齿槽'],
quiz: [
'A 30-tooth gear drives a 10-tooth gear. One turn of the big gear gives how many small turns?|30齿带动10齿。大齿轮转一圈，小齿轮转几圈？|3|3圈|1|1圈|10|10圈|30 teeth pass the contact point, and 30 ÷ 10 = 3.|啮合处走过30个齿，30÷10＝3。',
'Gear A turns clockwise. Gear B touches it. Gear B turns…|齿轮A顺时针转，齿轮B和它啮合。B会…|anticlockwise|逆时针|clockwise|顺时针|not at all|不转|Touching teeth move the same way at the contact, so the centres spin opposite ways.|接触处的齿朝同一方向移动，所以两轮转向相反。',
'What does a wheel on a fast gear need for a heavy car?|重车用高速齿轮会怎样？|more turning force to start|起步需要更大的力|no force at all|完全不用力|square tyres|方形轮胎|Speeding up with gears costs turning force.|齿轮增速会牺牲力矩。' ],
design: 'Swap the small gear so the wheel makes exactly {goal} turns while the motor makes 2.|换一个小齿轮，让马达转2圈时，车轮正好转{goal}圈。|Wheel turns = motor turns × 24 ÷ teeth on the small gear.|车轮圈数＝马达圈数×24÷小齿轮齿数。',
faults: {
bigpinion: 'The car crawls, much slower than usual.|赛车爬得很慢，比平时慢很多。|Fit a 12-tooth gear|换回12齿齿轮|Paint the wheel|给轮子上漆|Fit an even bigger gear|换更大的齿轮|A 36-tooth gear turns less than once per motor turn.|36齿齿轮在马达转一圈时还转不满一圈。',
loosewheel: 'The gears spin but the wheel stays still.|齿轮在转，车轮却不动。|Fix the wheel tightly to its axle|把车轮牢牢固定在轴上|Add more teeth to the motor|给马达加齿|Make the board longer|加长底板|A loose wheel does not share the axle’s turning.|松动的车轮不会跟着轴一起转。' },
real: 'Cars, hand drills and clocks all use gear pairs to change speed.|汽车、手摇钻和钟表都用齿轮组改变转速。',
tryit: 'Mark a tooth on two toy gears or bottle caps with notched edges and count turns together.|在两个玩具齿轮上各做一个记号，一起数圈数。'
},
{ // 1 Bunny Bounce
name: 'Bunny Meadow|兔兔草原',
story: 'The bouncing stage has stopped. Bunny needs a cam that lifts just right.|弹跳舞台停了。小兔需要一个高度刚好的凸轮。',
machine: 'Cam lifter|凸轮升降台',
parts: {
frame: 'Stage frame|舞台支架|Holds the axle and the guide.|固定轮轴和导向套。',
motor: 'Motor|马达|Turns the cam steadily.|匀速带动凸轮。',
cam: 'Off-centre cam|偏心凸轮|A round disc turning around a point away from its middle.|圆盘绕着不在圆心的点转动。',
guide: 'Guide sleeve|导向套|Lets the rod move only up and down.|让推杆只能上下移动。',
follower: 'Follower rod|从动杆|Rests on the cam and copies its height.|靠在凸轮上，跟着凸轮的高度起落。',
rider: 'Bunny platform|小兔踏板|Rides on top of the follower.|装在从动杆顶端。' },
notes: [
'A cam changes turning motion into up-and-down motion.|凸轮把转动变成上下运动。',
'The total lift of this round cam is twice its offset.|这种圆形偏心凸轮的总升程是偏心距的两倍。',
'Car engines use cams to open and close valves.|汽车发动机用凸轮开关气门。',
'A follower only copies the cam while something keeps them touching.|从动件要一直贴着凸轮，才能跟着它动。',
'Differently shaped cams can pause, jump or move gently.|不同形状的凸轮能做出停顿、跳动或缓慢移动。' ],
words: ['cam|凸轮|a shaped turning part|有特定形状的转动零件', 'follower|从动件|the part that rides on the cam|贴在凸轮上运动的零件', 'offset|偏心距|distance from the middle to the axle|圆心到转轴的距离'],
quiz: [
'A cam offset is 3 cm. How far does the follower travel from lowest to highest?|偏心距3厘米，从动件从最低到最高移动多远？|6 cm|6厘米|3 cm|3厘米|9 cm|9厘米|Lift is twice the offset.|升程是偏心距的两倍。',
'The axle is in the exact centre of a round cam. What happens?|圆形凸轮的轴正好在圆心，会怎样？|the follower stays at one height|从动件高度不变|it jumps twice as high|跳得高一倍|the motor runs backwards|马达倒转|Every point of the rim is the same distance from the axle.|轮缘每一点到轴的距离都一样。',
'What does the guide sleeve stop?|导向套阻止什么？|sideways wobbling|左右摇晃|the cam turning|凸轮转动|gravity|重力|It keeps the rod moving in one straight line.|它让推杆沿直线运动。' ],
design: 'Choose a cam so Bunny bounces exactly {goal} cm.|选一个凸轮，让小兔正好弹起{goal}厘米。|Lift = 2 × offset.|升程＝2×偏心距。',
faults: {
centred: 'The cam spins but Bunny does not move.|凸轮在转，小兔却不动。|Move the axle away from the centre|把转轴移离圆心|Spin the motor faster|让马达转得更快|Add a second Bunny|再放一只小兔|With no offset there is no lift.|偏心距为零就没有升程。',
noguide: 'The rod tips sideways and Bunny cannot bounce straight.|推杆歪向一边，小兔跳不直。|Refit the guide sleeve|装回导向套|Use a square cam|换方形凸轮|Remove the platform|拆掉踏板|The guide holds the rod upright while the cam pushes it.|凸轮推动时，导向套保持推杆竖直。' },
real: 'Sewing machines, music boxes and engine valves use cams.|缝纫机、八音盒和发动机气门都用凸轮。',
tryit: 'Cut a cardboard circle, pin it off-centre on a pencil and watch a straw resting on top.|剪一个纸板圆，偏心插在铅笔上，观察搁在上面的吸管。'
},
{ // 2 Mystery Lift
name: 'Gift Harbour|礼物港',
story: 'The surprise boxes are stuck on the dock. Rig the pulleys and hoist them safely.|惊喜盒子堆在码头。装好滑轮，把它们安全吊起来。',
machine: 'Pulley hoist|滑轮吊装台',
parts: {
frame: 'Hoist beam|吊梁|Carries the fixed wheel and the weight.|承受定滑轮和重物。',
motor: 'Winch motor|卷扬马达|Winds rope onto the drum.|把绳子卷到卷筒上。',
drum: 'Rope drum|卷筒|Each turn winds one circumference of rope.|每转一圈收起一个周长的绳子。',
topwheel: 'Fixed pulley|定滑轮|Changes the direction of the pull.|改变拉力方向。',
box: 'Moving pulley and box|动滑轮和礼物盒|Two rope strands share its weight.|两段绳子分担它的重量。',
rope: 'Rope|绳子|Carries the pull from drum to box.|把拉力从卷筒传到盒子。' },
notes: [
'A fixed pulley changes direction but does not reduce the force you need.|定滑轮只改变方向，不省力。',
'With two supporting strands you pull half as hard, but twice as far.|两段绳子承重，用一半的力，但要拉两倍长。',
'No pulley system gives free energy. Force saved is paid for in distance.|滑轮不会白给能量，省下的力要用距离来换。',
'Real pulleys lose some effort to friction.|真实滑轮会因摩擦多费一点力。',
'Tower cranes reeve the cable through several pulleys.|塔吊让钢缆穿过多个滑轮。' ],
words: ['pulley|滑轮|a grooved wheel that guides rope|带槽的导绳轮', 'strand|承重绳段|a length of rope holding the load|吊住重物的一段绳', 'load|负载|what is being lifted|被提起的东西'],
quiz: [
'Four strands hold a box. You pull 40 cm. How high does it rise?|四段绳子吊着盒子，拉40厘米，盒子升多高？|10 cm|10厘米|40 cm|40厘米|160 cm|160厘米|The pulled rope is shared by four strands: 40 ÷ 4.|拉出的绳长由四段分担：40÷4。',
'Why add a moving pulley?|为什么加动滑轮？|to lift with less force|省力|to make rope heavier|让绳子更重|to lift with no energy|不用能量|The load hangs on more strands.|重物挂在更多绳段上。',
'What is the price of lifting with less force?|省力的代价是什么？|pulling more rope|要拉更长的绳子|the box shrinks|盒子变小|time stops|时间停止|Work stays about the same: less force over more distance.|做功基本不变：力小了，距离长了。' ],
design: 'The winch pulls in 40 cm of rope. Rig the box so it rises exactly {goal} cm.|卷扬机收进40厘米绳子。选择穿绳方式，让盒子正好升{goal}厘米。|Height = rope pulled ÷ supporting strands.|升高＝收绳长度÷承重绳段数。',
faults: {
ropeoff: 'The drum turns but the box stays on the dock.|卷筒在转，盒子还在码头上。|Thread the rope back through the wheels|把绳子重新穿过滑轮|Push the box harder|用力推盒子|Paint the drum|给卷筒上漆|Without the rope nothing carries the pull to the box.|没有绳子，拉力传不到盒子。',
onestrand: 'The motor strains because one strand carries all the weight.|一段绳子扛着全部重量，马达很吃力。|Thread a second strand through the moving pulley|让绳子再绕过动滑轮|Make the box heavier|让盒子更重|Cut the rope shorter|把绳子剪短|Two strands halve the pull on the drum.|两段绳子让卷筒受力减半。' },
real: 'Sailing boats, flagpoles and gym machines use pulleys.|帆船、旗杆和健身器械都用滑轮。',
tryit: 'Loop a ribbon under a mug handle, hold one end still and pull the other. Measure both moves.|把丝带穿过杯柄，一头固定，拉另一头，量一量两者移动多少。'
},
{ // 3 Coaster Cove
name: 'Coaster Cove|过山车湾',
story: 'The first hill is silent. Repair the chain lift before the riders arrive.|第一座大坡没有动静。在游客到来前修好链条提升机。',
machine: 'Chain lift|链条提升机',
parts: {
frame: 'Lift ramp|提升坡架|Holds the sprockets and track.|固定链轮和轨道。',
motor: 'Lift motor|提升马达|Drives the lower sprocket.|带动下链轮。',
lower: 'Drive sprocket|主动链轮|Teeth catch the chain links.|链轮齿卡住链节。',
upper: 'Top sprocket|顶部链轮|Guides the chain back down.|让链条回转下行。',
chain: 'Lift chain|提升链条|A loop of links that carries motion uphill.|环形链节，把动力带上坡。',
cart: 'Coaster car|过山车|Hooks onto the chain for the climb.|爬坡时钩在链条上。',
dog: 'Anti-rollback catch|防倒退卡爪|Drops behind a step so the car cannot slide back.|卡在齿后，让车不能倒滑。' },
notes: [
'Many coasters have no motor on board. The lift gives them height, gravity does the rest.|许多过山车车上没有马达，提升坡给它高度，之后靠重力。',
'The clicking sound on a lift hill is often the anti-rollback catch.|爬坡时的咔嗒声常常来自防倒退卡爪。',
'A higher start stores more gravitational energy.|起点越高，储存的重力势能越多。',
'Friction and air slow a real coaster, so later hills are lower.|摩擦和空气阻力让过山车变慢，所以后面的坡更低。',
'Sprocket teeth fit inside the chain, so the chain cannot slip.|链轮齿嵌在链节里，链条不会打滑。' ],
words: ['sprocket|链轮|a toothed wheel for a chain|带链条的齿轮', 'energy|能量|the ability to do work|做功的本领', 'ratchet|棘爪|a catch allowing one direction only|只允许单向运动的卡爪'],
quiz: [
'Where is a coaster car usually fastest?|过山车通常在哪里最快？|near the bottom of the first drop|第一个大坡底部附近|at the top of the lift|提升坡顶端|while it waits in the station|在站台等待时|Height has turned into motion.|高度变成了速度。',
'Why fit an anti-rollback catch?|为什么装防倒退卡爪？|to hold the car if the chain stops|链条停下时拉住车|to make music|发出音乐|to make the car heavier|让车变重|It is a safety part.|它是安全部件。',
'A sprocket has 12 teeth. One turn moves how many chain links?|12齿链轮转一圈，链条走几节？|12|12节|6|6节|24|24节|Each tooth moves one link.|每个齿带动一节。' ],
design: 'In 2 motor turns the chain must move exactly {goal} links. Pick the drive sprocket.|马达转2圈，链条要正好走{goal}节。选主动链轮。|Links = sprocket teeth × turns.|链节数＝链轮齿数×圈数。',
faults: {
chainoff: 'The motor spins but the car stays at the bottom.|马达在转，车停在坡底。|Loop the chain back over both sprockets|把链条装回两个链轮|Add a bell|装一个铃|Remove the track|拆掉轨道|No chain, no transfer of motion.|没有链条就无法传递运动。',
nodog: 'When the motor stops, the car rolls back down.|马达一停，车就倒滑下来。|Refit the anti-rollback catch|装回防倒退卡爪|Grease the track|给轨道上油|Use a smaller car|换小车|The catch holds the car when the chain cannot.|链条撑不住时，卡爪挡住车。' },
real: 'Bicycles and escalators also use chains and sprockets.|自行车和自动扶梯也用链条和链轮。',
tryit: 'Roll a marble down a folded-card track from two heights and compare how far it climbs.|用折纸轨道从两个高度放弹珠，比较它能爬多高。'
},
{ // 4 Dino Factory
name: 'Dino Jungle|恐龙丛林',
story: 'Rex has stopped mid-step. Build the walking gearbox and get both feet moving.|小恐龙走到一半停住了。装好步行齿轮箱，让两只脚动起来。',
machine: 'Walking gearbox|步行齿轮箱',
parts: {
frame: 'Body frame|身体骨架|Holds the axles in place.|固定轮轴位置。',
motor: 'Motor|马达|The only power source in this toy.|这个玩具唯一的动力。',
pinion: 'Motor gear|马达齿轮|10 teeth, turns with the motor.|10个齿，和马达一起转。',
leggear: 'Leg gear|腿部齿轮|20 teeth, turns once for two motor turns.|20个齿，马达转两圈它转一圈。',
pinA: 'Left crank pin|左曲柄销|An off-centre pin that pulls the left leg round.|偏心的小轴，带着左腿转。',
pinB: 'Right crank pin|右曲柄销|Set half a turn from the left, so the feet take turns.|和左边错开半圈，两脚轮流迈步。',
legA: 'Left leg|左腿|Lifts, swings forward, plants and pushes.|抬起、前摆、落地、后蹬。',
legB: 'Right leg|右腿|Does the same, half a step later.|动作相同，慢半步。' },
notes: [
'A crank pin moves in a circle. A leg linkage turns that circle into a step.|曲柄销走圆周，连杆把圆周变成迈步。',
'Walking toys set their two cranks half a turn apart so one foot is down while the other lifts.|步行玩具把两个曲柄错开半圈，一脚撑地时另一脚抬起。',
'A small gear driving a big gear slows things down and adds turning force.|小齿轮带大齿轮，转得慢了，力矩大了。',
'Real dinosaurs walked with legs directly under their bodies, unlike most lizards.|恐龙的腿直接长在身体下方，和多数蜥蜴不同。',
'Fossil footprints help scientists estimate how dinosaurs moved.|脚印化石帮助科学家推测恐龙怎样行走。' ],
words: ['crank|曲柄|an arm or pin that turns in a circle|绕圈运动的臂或销', 'linkage|连杆机构|rods joined to shape motion|连接起来改变运动方式的杆', 'phase|相位|where a part is in its cycle|零件处在周期的哪个位置'],
quiz: [
'Both crank pins point the same way. What will Rex do?|两个曲柄销指向相同，小恐龙会怎样？|move both feet together|两只脚一起动|walk twice as fast|走得快一倍|walk backwards|倒着走|With no phase difference the legs copy each other.|没有相位差，两腿动作完全一样。',
'A 10-tooth gear drives a 20-tooth gear. The big gear turns…|10齿带动20齿，大齿轮…|half as fast|转速减半|twice as fast|转速加倍|at the same speed|转速相同|Each turn of the small gear moves only half the big one.|小齿轮转一圈，大齿轮只转半圈。',
'Where does a crank pin sit?|曲柄销装在哪里？|away from the centre|偏离中心处|exactly at the centre|正中心|outside the toy|玩具外面|It must move in a circle to pull the leg.|它必须绕圈才能拉动腿。' ],
design: 'In 4 motor turns Rex must take exactly {goal} steps. Pick the motor gear.|马达转4圈，小恐龙要正好走{goal}步。选马达齿轮。|Steps = 2 feet × 4 motor turns × motor teeth ÷ 20.|步数＝2只脚×4圈×马达齿数÷20。',
faults: {
samephase: 'Rex hops with both feet together and nearly topples.|小恐龙两脚一起跳，差点摔倒。|Set the right pin half a turn from the left|把右销调到和左销相差半圈|Make both legs longer|把两条腿加长|Remove one leg|拆掉一条腿|Opposite pins make the feet take turns.|销钉相对，双脚才会轮流。',
gap: 'The motor gear spins but the legs do not move.|马达齿轮在转，腿却不动。|Slide the leg gear in until the teeth mesh|把腿部齿轮推到啮合位置|Spin faster|转得更快|Paint the teeth|给齿上色|Teeth that do not touch cannot pass on motion.|齿不接触就传不了运动。' },
real: 'Wind-up toys and walking robots use cranks and linkages.|发条玩具和步行机器人用曲柄和连杆。',
tryit: 'Pin two card legs to opposite sides of a card disc and turn it slowly.|把两条纸板腿别在纸圆两侧相对的位置，慢慢转动。'
},
]
