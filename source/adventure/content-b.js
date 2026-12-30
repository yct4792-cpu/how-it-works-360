// Field guide, part 2: islands 5-8.
export const B = [
{ // 5 Car Factory
name: 'Motor Town|汽车小镇',
story: 'The test car drives the wrong way. Sort out its gears before the big parade.|试验车开反了。在大游行前把齿轮理顺。',
machine: 'Idler gear train|惰轮齿轮组',
parts: {
frame: 'Gear board|齿轮底板|Keeps the three axles in a row.|让三根轴排成一线。',
motor: 'Motor|马达|Turns the input gear.|带动输入齿轮。',
input: 'Input gear|输入齿轮|16 teeth on the motor.|马达上的16齿齿轮。',
idler: 'Idler gear|惰轮|Sits between two gears and flips the direction back.|夹在两齿轮之间，把方向翻回来。',
output: 'Output gear|输出齿轮|32 teeth, so it turns at half the motor speed.|32个齿，转速是马达的一半。',
wheel: 'Road wheel|车轮|Turns with the output gear.|和输出齿轮一起转。' },
notes: [
'An idler changes direction but not the overall speed ratio.|惰轮只改变方向，不改变总传动比。',
'With an odd number of gears in a row, the first and last turn the same way.|一排齿轮为单数时，首尾转向相同。',
'Car gearboxes use a reverse idler to drive backwards.|汽车变速箱用倒挡惰轮实现倒车。',
'Robots on car assembly lines weld with great repeatability.|汽车生产线上的机器人焊接位置非常一致。',
'Electric cars usually need only a single reduction gear.|电动汽车通常只需要一级减速齿轮。' ],
words: ['idler|惰轮|a middle gear that only passes motion on|只负责传递的中间齿轮', 'input|输入|where power enters|动力进入的一端', 'output|输出|where power leaves|动力输出的一端'],
quiz: [
'Input 16 teeth, idler 40, output 16. How fast is the output?|输入16齿，惰轮40齿，输出16齿。输出多快？|the same as the input|和输入一样|2½ times faster|快2.5倍|2½ times slower|慢2.5倍|The idler cancels out of the ratio.|惰轮在传动比中抵消了。',
'Three gears in a row. The first turns clockwise. The third turns…|三个齿轮排成一排，第一个顺时针，第三个…|clockwise|顺时针|anticlockwise|逆时针|in a square|走方形|Two direction flips bring it back.|翻转两次回到原方向。',
'Why use an idler?|为什么用惰轮？|to set direction and bridge a gap|改变方向并连接间距|to make free energy|制造免费能量|to stop the car|让车停下|It passes motion across a space.|它把运动传过一段距离。' ],
design: 'In 6 motor turns the wheel must turn exactly {goal} times. Pick the output gear.|马达转6圈，车轮要正好转{goal}圈。选输出齿轮。|Wheel turns = 6 × 16 ÷ output teeth.|车轮圈数＝6×16÷输出齿数。',
faults: {
noidler: 'The motor gear spins but the wheel never moves.|马达齿轮在转，车轮一直不动。|Fit the idler in the gap|把惰轮装进空隙|Use a longer axle|换长轴|Turn the board upside down|把底板倒过来|The outer gears are too far apart to touch.|两端齿轮相距太远，碰不到。',
reversed: 'The car drives backwards.|车子倒着开。|Put the idler back between the gears|把惰轮装回两齿轮之间|Turn the wheel over|把车轮翻面|Add a horn|加个喇叭|Two touching gears spin opposite ways; the idler flips it again.|两齿轮直接啮合转向相反，惰轮再翻转一次。' },
real: 'Printers and clocks use idlers to carry motion across a space.|打印机和钟表用惰轮跨距离传动。',
tryit: 'Line up three coins, roll the first without slipping and watch the third.|三枚硬币排一排，无滑动地转第一枚，观察第三枚。'
},
{ // 6 Sky Airport
name: 'Cloud Airport|云端机场',
story: 'Flight 360 cannot fold its wheels. Repair the screw actuator before departure.|360号航班收不起机轮。起飞前修好丝杠装置。',
machine: 'Landing-gear screw|起落架丝杠',
parts: {
frame: 'Wing bay|机翼舱|Carries the screw and strut.|安装丝杠和支柱。',
motor: 'Gear motor|减速马达|Turns the screw.|带动丝杠旋转。',
screw: 'Lead screw|丝杠|A threaded rod. Each turn moves the nut by one lead.|带螺纹的杆，每转一圈螺母移动一个导程。',
nut: 'Travelling nut|移动螺母|Cannot spin, so it slides along the thread.|不能转动，只能沿螺纹滑动。',
strut: 'Folding strut|折叠支柱|The nut pulls it up into the bay.|螺母把它拉进舱内。',
tyre: 'Landing wheel|机轮|Rolls on the runway.|在跑道上滚动。' },
notes: [
'A screw turns many small rotations into a short, strong push.|丝杠把许多圈转动变成短而有力的推动。',
'Lead is how far the nut moves in one turn.|导程是丝杠转一圈螺母移动的距离。',
'Retracting wheels reduces drag in flight.|飞行时收起机轮可以减小阻力。',
'Many large airliners use hydraulics rather than screws for landing gear. This model uses a screw.|很多大型客机用液压收放起落架，本模型用丝杠。',
'A wing makes lift as air flows around its shape and angle.|机翼的形状和迎角让气流产生升力。' ],
words: ['lead|导程|distance moved per turn|每圈移动的距离', 'actuator|作动器|a part that makes something move|让部件运动的装置', 'drag|阻力|the push of air against motion|空气阻碍运动的力'],
quiz: [
'A screw has a 4 mm lead. How far does the nut move in 5 turns?|导程4毫米，转5圈螺母走多远？|20 mm|20毫米|9 mm|9毫米|4 mm|4毫米|Travel = lead × turns.|行程＝导程×圈数。',
'Why must the nut not spin with the screw?|螺母为什么不能跟着丝杠转？|otherwise it would not travel|否则它不会移动|it would turn into a bolt|会变成螺栓|it gets cold|会变冷|The thread only pushes it along if it is held from turning.|只有限制转动，螺纹才能推着它走。',
'What helps an aeroplane fly more smoothly after take-off?|起飞后什么能让飞机阻力更小？|folding the wheels away|收起机轮|opening the doors|打开舱门|adding flags|插上旗子|Fewer parts stick into the airflow.|伸进气流的部件更少。' ],
design: 'In 3 motor turns the nut must travel exactly {goal} mm. Pick the screw.|马达转3圈，螺母要正好移动{goal}毫米。选丝杠。|Travel = lead × 3.|行程＝导程×3。',
faults: {
stripped: 'The screw spins but the wheel stays down.|丝杠在转，机轮还放着。|Fit a new nut on the thread|在螺纹上装新螺母|Inflate the tyre|给轮胎打气|Open the window|打开舷窗|A missing nut cannot carry the screw’s motion.|没有螺母，丝杠的运动传不出去。',
finethread: 'The wheel folds far too slowly to finish in time.|机轮收得太慢，来不及。|Fit the screw with the longer lead|换导程大的丝杠|Fit a heavier wheel|换更重的机轮|Use shorter wings|换短机翼|A tiny lead needs many more turns.|导程太小，需要转很多圈。' },
real: 'Jacks, vices and 3D printers use lead screws.|千斤顶、台钳和3D打印机都用丝杠。',
tryit: 'Count how many turns a jar lid needs to move 1 cm down its thread.|数一数瓶盖沿螺纹下降1厘米要拧几圈。'
},
{ // 7 Ice Cream Lab
name: 'Sundae Summit|圣代峰',
story: 'Cones are piling up and scoops are missing the mark. Restart the sweet line.|甜筒堆成一团，冰淇淋球打偏了。重新启动甜品线。',
machine: 'Sensor conveyor|感应传送带',
parts: {
frame: 'Line table|生产线台架|Holds both rollers level.|让两个滚筒保持水平。',
motor: 'Belt motor|传送马达|Drives one roller.|带动一个滚筒。',
drive: 'Drive roller|主动滚筒|Grips the belt and pulls it.|抓住皮带往前拉。',
tail: 'Tail roller|从动滚筒|Turns because the belt moves.|靠皮带带动。',
belt: 'Food belt|食品传送带|A closed loop that carries cones.|闭合的带子，运送甜筒。',
cone: 'Waffle cone|华夫甜筒|Waits under the dispenser for its scoop.|停在出料口下等冰淇淋。',
sensor: 'Cone sensor|甜筒传感器|Spots a cone and stops the belt in the right place.|发现甜筒，让皮带停在正确位置。' },
notes: [
'A belt moves one roller circumference for each turn of the drive roller.|主动滚筒每转一圈，皮带走一个周长。',
'Sensors let machines react: detect, decide, then act.|传感器让机器能反应：检测、判断、行动。',
'Ice cream is frozen while it is churned, which traps tiny air bubbles.|冰淇淋边冻边搅拌，锁住细小气泡。',
'Food factories clean belts often to keep food safe.|食品厂经常清洗传送带，保证卫生。',
'Supermarket checkouts use belts too.|超市收银台也用传送带。' ],
words: ['conveyor|输送机|a machine that carries things along|运送物品的机器', 'sensor|传感器|a part that detects something|探测信息的部件', 'roller|滚筒|a turning drum under a belt|皮带下转动的圆筒'],
quiz: [
'A roller’s edge is 30 cm around. After 3 turns the belt moves…|滚筒周长30厘米，转3圈皮带走…|90 cm|90厘米|33 cm|33厘米|10 cm|10厘米|30 × 3 = 90.|30×3＝90。',
'What does the sensor do?|传感器做什么？|tells the machine a cone has arrived|告诉机器甜筒到了|freezes the belt|把皮带冻住|eats the cone|吃掉甜筒|It detects, so the controller can stop the belt.|它先探测，控制器才能停带。',
'A slack belt on a turning roller will…|松弛的皮带配转动的滚筒会…|slip and not move properly|打滑走不动|run faster|跑得更快|turn into a chain|变成链条|A belt needs grip.|皮带需要摩擦力。' ],
design: 'One motor turn must move the belt exactly {goal} cm. Pick the drive roller.|马达转1圈，皮带要正好走{goal}厘米。选主动滚筒。|Belt travel = roller circumference × turns.|皮带行程＝滚筒周长×圈数。',
faults: {
beltoff: 'The roller spins but the cones do not move.|滚筒在转，甜筒不动。|Stretch the belt over both rollers|把皮带套上两个滚筒|Add sprinkles|撒彩针糖|Lower the table|降低台面|The belt is what carries the cones.|运送甜筒靠的是皮带。',
nosensor: 'Cones run straight past and scoops fall on the belt.|甜筒直接冲过去，冰淇淋掉在带上。|Refit the cone sensor|装回甜筒传感器|Make scoops bigger|把球做大|Run the motor faster|让马达更快|Without detection the belt never knows when to stop.|没有检测，皮带不知道何时停。' },
real: 'Airports, factories and recycling centres move things on conveyors.|机场、工厂和回收中心用传送带运东西。',
tryit: 'Roll a can under a ribbon loop and see which way the top and bottom move.|把罐子套进丝带圈里滚动，看看上下两边往哪走。'
},
{ // 8 Steam Valley
name: 'Steam Valley|蒸汽山谷',
story: 'The old engine wheezes at the station. Set the rod and valve so it can roll again.|老火车在车站喘气。装好连杆和气门，让它重新出发。',
machine: 'Piston and connecting rod|活塞与连杆',
parts: {
frame: 'Engine bed|发动机底座|Holds cylinder and crank in line.|让气缸和曲轴对齐。',
motor: 'Crank axle|曲轴|The axle the flywheel turns on.|飞轮转动所绕的轴。',
flywheel: 'Flywheel|飞轮|A heavy wheel that keeps the motion smooth.|沉重的轮子让运动更平稳。',
pin: 'Crank pin|曲柄销|Off-centre pin that the rod pushes.|连杆推动的偏心销。',
piston: 'Piston|活塞|Slides inside the cylinder.|在气缸内滑动。',
rod: 'Connecting rod|连杆|Links piston and crank pin.|连接活塞和曲柄销。',
valve: 'Slide valve|滑阀|Lets steam in on one side, then the other.|让蒸汽先进一侧，再进另一侧。' },
notes: [
'Steam pushes the piston; the rod and crank turn that push into rotation.|蒸汽推动活塞，连杆和曲柄把推力变成转动。',
'The piston stroke is twice the crank radius.|活塞行程是曲柄半径的两倍。',
'The valve runs about a quarter turn ahead of the piston so steam arrives on time.|气门比活塞提前约四分之一圈，蒸汽才能按时进入。',
'A flywheel carries the engine past the points where the rod cannot push it round.|飞轮带着发动机越过连杆推不动的死点。',
'Steam engines powered early trains, ships and factories.|蒸汽机曾驱动早期的火车、轮船和工厂。' ],
words: ['piston|活塞|a plug sliding in a tube|在筒里滑动的圆柱', 'stroke|行程|the distance the piston travels|活塞移动的距离', 'valve|气门|a door for gas or liquid|控制气体或液体的门'],
quiz: [
'The crank radius is 20 cm. The stroke is…|曲柄半径20厘米，行程是…|40 cm|40厘米|20 cm|20厘米|10 cm|10厘米|The pin moves from one side of its circle to the other.|销钉从圆的一侧走到另一侧。',
'What is a flywheel for?|飞轮有什么用？|keeping the turning smooth|让转动平稳|making steam|制造蒸汽|steering the train|给火车转向|Its stored motion carries past weak points.|储存的动能带它越过死点。',
'The rod changes sliding motion into…|连杆把往复滑动变成…|turning motion|旋转运动|sound only|只有声音|light|光|Together with the crank.|和曲柄配合实现。' ],
design: 'Set the crank so the piston stroke is exactly {goal} cm.|调整曲柄，让活塞行程正好{goal}厘米。|Stroke = 2 × crank radius.|行程＝2×曲柄半径。',
faults: {
timing: 'The engine shudders and stops at each end.|发动机抖动，走到两头就停。|Set the valve a quarter turn ahead|让气门提前四分之一圈|Make the chimney taller|把烟囱加高|Add a second whistle|加个汽笛|Steam must arrive as the piston is ready to move back.|活塞准备返回时蒸汽要正好到。',
rodoff: 'The flywheel turns but the piston stays still.|飞轮在转，活塞不动。|Reconnect the connecting rod|装回连杆|Fill the tender|给煤水车加料|Repaint the boiler|重新给锅炉上漆|The rod is the only link between them.|连杆是两者唯一的连接。' },
real: 'Car engines still use pistons, rods and crankshafts.|汽车发动机至今仍用活塞、连杆和曲轴。',
tryit: 'Turn a bicycle pedal slowly and watch how your knee moves up and down.|慢慢转动自行车踏板，看看膝盖怎样上下运动。'
},
]
