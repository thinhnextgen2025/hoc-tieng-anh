// Kho nội dung: từ vựng, ngữ pháp, đọc, viết, nói. Cấp độ 1=A1 … 5=C1.
// Từ vựng: "từ|nghĩa|câu ví dụ"
const VOCAB_RAW = {
1: {
"Chào hỏi & bản thân": `name|tên|My name is Thinh.
meet|gặp|Nice to meet you.
work|làm việc|I work in sales.
job|công việc, nghề|What is your job?
company|công ty|My company is very big.
family|gia đình|I have a small family.
live|sống|I live in Ho Chi Minh City.
morning|buổi sáng|I drink coffee every morning.
today|hôm nay|Today is Monday.
tomorrow|ngày mai|See you tomorrow.
week|tuần|I work five days a week.
busy|bận|I am busy today.
free|rảnh; miễn phí|Are you free this evening?
help|giúp đỡ|Can you help me?
thank|cảm ơn|Thank you for your help.
sorry|xin lỗi|Sorry, I am late.
understand|hiểu|I don't understand.
repeat|lặp lại|Can you repeat that, please?
speak|nói|Do you speak English?
slowly|chậm|Please speak slowly.`,
"Hằng ngày & công việc": `eat|ăn|We eat lunch at twelve.
drink|uống|Would you like something to drink?
buy|mua|I want to buy a new phone.
sell|bán|We sell beer to many shops.
shop|cửa hàng|The shop opens at seven.
price|giá|What is the price?
cheap|rẻ|This one is cheap.
expensive|đắt|That car is very expensive.
money|tiền|I don't have much money.
time|thời gian; giờ|What time is it?
early|sớm|I get up early.
late|muộn, trễ|The bus is late.
office|văn phòng|I go to the office by motorbike.
phone|điện thoại|My phone is on the table.
call|gọi điện|I will call you later.
email|thư điện tử|Please send me an email.
meeting|cuộc họp|The meeting starts at nine.
boss|sếp|My boss is very kind.
team|đội, nhóm|Our team has six people.
customer|khách hàng|The customer is happy.`,
"Đi lại & thời tiết": `left|bên trái|Turn left here.
right|bên phải; đúng|Turn right at the corner.
near|gần|The hotel is near the airport.
far|xa|Is it far from here?
ticket|vé|I need a ticket to Hanoi.
weather|thời tiết|The weather is hot today.
hot|nóng|It is very hot in April.
cold|lạnh|The beer is cold.
open|mở|Is the store open now?
close|đóng|They close at ten at night.`
},
2: {
"Công việc": `colleague|đồng nghiệp|My colleague helps me a lot.
manager|quản lý|I am a sales manager.
report|báo cáo|I need to finish this report.
schedule|lịch trình|My schedule is full this week.
deadline|hạn chót|The deadline is Friday.
appointment|cuộc hẹn|I have an appointment at three.
visit|thăm, ghé|We visit ten stores every day.
order|đơn hàng; đặt hàng|The shop placed a big order.
deliver|giao hàng|We deliver the goods on Monday.
product|sản phẩm|This is our new product.
sales|doanh số; bán hàng|Sales are good this month.
target|chỉ tiêu, mục tiêu|We reached our target.
plan|kế hoạch|What is your plan for next week?
problem|vấn đề|We have a small problem.
solve|giải quyết|Let's solve this problem together.
check|kiểm tra|Please check the numbers again.
send|gửi|I sent the file yesterday.
receive|nhận|Did you receive my message?
reply|trả lời (thư, tin nhắn)|Please reply before Friday.
attach|đính kèm|I attached the report to the email.`,
"Giao tiếp": `agree|đồng ý|I agree with you.
suggest|gợi ý, đề xuất|I suggest we start early.
explain|giải thích|Can you explain this chart?
ask|hỏi|Can I ask a question?
answer|câu trả lời; trả lời|That is a good answer.
mean|có nghĩa là|What do you mean?
example|ví dụ|Can you give me an example?
idea|ý tưởng|That's a great idea.
sure|chắc chắn|Are you sure?
maybe|có lẽ|Maybe we can meet on Tuesday.
probably|chắc là|He will probably be late.
already|đã… rồi|I have already finished.
yet|chưa (câu phủ định, câu hỏi)|I haven't called him yet.
still|vẫn|I am still waiting.
usually|thường thường|I usually start work at eight.`,
"Cuộc sống": `holiday|kỳ nghỉ, ngày lễ|We have a holiday next week.
hobby|sở thích|My hobby is playing football.
healthy|khỏe mạnh|I want to stay healthy.
tired|mệt|I'm tired after a long day.
traffic|giao thông|The traffic is terrible today.
crowded|đông đúc|The market is very crowded.
weekend|cuối tuần|What did you do last weekend?
invite|mời|I want to invite you to dinner.
prefer|thích hơn|I prefer tea to coffee.
enjoy|thích, tận hưởng|I enjoy my job.
borrow|mượn|Can I borrow your pen?
lend|cho mượn|Can you lend me some money?
remember|nhớ|I can't remember his name.
forget|quên|Don't forget the meeting.
choose|chọn|You can choose any color.`
},
3: {
"Kinh doanh": `increase|tăng|Sales increased by ten percent.
decrease|giảm|The price decreased last month.
compare|so sánh|Let's compare this year with last year.
competitor|đối thủ cạnh tranh|Our competitor lowered its prices.
market share|thị phần|We want to grow our market share.
promotion|khuyến mãi; thăng chức|The promotion ends on Sunday.
discount|giảm giá, chiết khấu|We can give you a five percent discount.
stock|hàng tồn kho|The shop is out of stock.
supplier|nhà cung cấp|We need a new supplier.
distributor|nhà phân phối|The distributor delivers to three hundred outlets.
display|trưng bày|A good display helps sales.
contract|hợp đồng|We signed the contract yesterday.
negotiate|đàm phán|We need to negotiate a better price.
budget|ngân sách|We are over budget this quarter.
profit|lợi nhuận|Profit is more important than volume.
growth|sự tăng trưởng|We expect strong growth next year.
result|kết quả|The results are better than expected.
performance|hiệu suất, kết quả làm việc|Her performance this year was excellent.
improve|cải thiện|We must improve our service.
achieve|đạt được|We achieved our target this month.`,
"Công sở": `responsible for|chịu trách nhiệm về|I am responsible for five areas.
in charge of|phụ trách|Who is in charge of this project?
deal with|xử lý, giải quyết|I have to deal with many complaints.
follow up|theo dõi tiếp, liên hệ lại|I will follow up with the customer tomorrow.
postpone|hoãn|The meeting was postponed to Monday.
cancel|hủy|They cancelled the order.
confirm|xác nhận|Please confirm your attendance.
arrange|sắp xếp|I'll arrange a meeting with the team.
available|có sẵn; rảnh|Are you available on Thursday?
urgent|khẩn cấp|This is urgent, please call me back.
priority|ưu tiên|Customer service is our top priority.
feedback|phản hồi, góp ý|Thank you for your feedback.
opinion|ý kiến|In my opinion, the plan is too risky.
decision|quyết định|We need to make a decision today.
experience|kinh nghiệm; trải nghiệm|I have ten years of experience in sales.
skill|kỹ năng|Communication is an important skill.`,
"Từ nối & cụm từ": `however|tuy nhiên|The plan is good. However, it is expensive.
although|mặc dù|Although it rained, we visited all the stores.
because of|bởi vì (+ danh từ)|The delivery was late because of the rain.
instead of|thay vì|Let's call instead of sending an email.
as soon as|ngay khi|I'll call you as soon as I arrive.
unless|trừ khi|We won't win unless we work together.
on time|đúng giờ|Please be on time.
in advance|trước (thời hạn)|Please book the room in advance.
by the way|nhân tiện|By the way, how was your trip?
it depends|còn tùy|It depends on the price.
make sure|đảm bảo|Make sure the beer is cold.
figure out|tìm ra, hiểu ra|We need to figure out why sales dropped.
point out|chỉ ra|She pointed out a mistake in the report.
look forward to|mong đợi|I look forward to hearing from you.`
},
4: {
"Chiến lược": `strategy|chiến lược|Our strategy focuses on rural areas.
objective|mục tiêu|The main objective is to increase distribution.
implement|triển khai|We will implement the new plan in January.
execute|thực thi|Good ideas mean nothing if we can't execute them.
evaluate|đánh giá|We evaluate each program after one month.
analyze|phân tích|Let's analyze the data before we decide.
trend|xu hướng|There is a clear trend toward premium beer.
opportunity|cơ hội|This is a big opportunity for us.
challenge|thách thức|The biggest challenge is the price war.
risk|rủi ro|What are the risks of this plan?
impact|tác động|The new tax had a big impact on sales.
sustainable|bền vững|We need sustainable growth.
efficient|hiệu quả (ít lãng phí)|The new route is more efficient.
effective|hiệu quả (đạt kết quả)|This promotion was very effective.
allocate|phân bổ|We allocated more budget to the north.
forecast|dự báo|The forecast for the first quarter looks positive.
consistent|nhất quán, đều đặn|We need consistent execution in every outlet.
coverage|độ phủ|We improved coverage in rural areas.
loyalty|sự trung thành|Customer loyalty is hard to win.
benchmark|chuẩn so sánh|We use last year's results as a benchmark.`,
"Lãnh đạo & con người": `delegate|giao việc, ủy quyền|A good manager knows how to delegate.
motivate|tạo động lực|How do you motivate your team?
coach|huấn luyện, kèm cặp|I coach my sales reps every week.
empower|trao quyền|We empower staff to make small decisions.
accountable|chịu trách nhiệm (giải trình)|Everyone is accountable for their own targets.
commitment|sự cam kết|Thank you for your commitment.
recognize|ghi nhận; nhận ra|We should recognize good performance.
conflict|mâu thuẫn|He handled the conflict calmly.
constructive|mang tính xây dựng|Thank you for the constructive feedback.
initiative|sự chủ động; sáng kiến|She took the initiative to fix the problem.
reluctant|miễn cưỡng, ngần ngại|The shop owner was reluctant to change.
persuade|thuyết phục|I persuaded him to try our new product.`,
"Diễn đạt nâng cao": `furthermore|hơn nữa|Furthermore, the cost is lower.
therefore|vì vậy|Demand is high; therefore, we need more stock.
whereas|trong khi (đối lập)|The city grew five percent, whereas rural areas grew twelve.
in terms of|về mặt|In terms of volume, we are number one.
as a result|kết quả là|As a result, sales went up.
on the other hand|mặt khác|On the other hand, the risk is high.
take into account|tính đến|We must take the weather into account.
come up with|nghĩ ra|She came up with a smart solution.
carry out|tiến hành|We carried out a survey in two hundred outlets.
set up|thiết lập, dựng lên|We set up a new distributor last year.
run out of|hết, cạn|We ran out of stock on Friday.
keep track of|theo dõi|I use an app to keep track of my visits.
in the long run|về lâu dài|In the long run, this will save money.
significant|đáng kể|There was a significant drop in sales.
approximately|xấp xỉ|Approximately three hundred outlets joined the program.
crucial|then chốt|Timing is crucial in this business.
reliable|đáng tin cậy|We need a reliable partner.`
},
5: {
"Quản trị": `leverage|tận dụng|We can leverage our strong brand.
streamline|tinh gọn|We streamlined the ordering process.
mitigate|giảm thiểu|How can we mitigate this risk?
prioritize|ưu tiên|We need to prioritize high-value outlets.
align|thống nhất, căn chỉnh|Let's align our goals before the launch.
scalable|có thể mở rộng quy mô|We need a scalable model.
comprehensive|toàn diện|We did a comprehensive review.
feasible|khả thi|Is this plan feasible within budget?
substantial|đáng kể, lớn|We made a substantial investment.
anticipate|lường trước|We anticipate strong demand during Tet.
compelling|thuyết phục, hấp dẫn|We need a compelling offer.
bottleneck|điểm nghẽn|Delivery is the main bottleneck.
trade-off|sự đánh đổi|There is a trade-off between price and volume.
stakeholder|bên liên quan|We must keep all stakeholders informed.
leeway|khoảng linh hoạt|We have some leeway on the price.
consensus|sự đồng thuận|We finally reached a consensus.
incentive|ưu đãi khích lệ|The incentive motivated retailers to display more.
penetration|độ thâm nhập (thị trường)|Penetration in rural areas is still low.
momentum|đà (phát triển)|We must keep the momentum going.
underperform|kém hơn kỳ vọng|Two areas underperformed this quarter.`,
"Diễn đạt tinh tế": `nevertheless|tuy vậy|The cost is high. Nevertheless, it's worth it.
notwithstanding|bất chấp|Notwithstanding the delays, we finished on time.
to some extent|ở một mức độ nào đó|I agree to some extent.
by and large|nhìn chung|By and large, the results were positive.
with regard to|liên quan đến|With regard to pricing, we need more data.
given that|xét rằng|Given that demand is rising, we should add stock.
provided that|miễn là|We'll agree, provided that payment is on time.
be that as it may|dù sao đi nữa|Be that as it may, we still need a decision.
it goes without saying|khỏi phải nói|It goes without saying that safety comes first.
on the whole|nói chung|On the whole, the team did well.
in hindsight|nhìn lại thì|In hindsight, we should have started earlier.`,
"Giao tiếp chuyên nghiệp": `touch base|trao đổi nhanh|Let's touch base next week.
circle back|quay lại bàn sau|Can we circle back to this point later?
on the same page|cùng hiểu một ý|Let's make sure we're on the same page.
heads-up|lời báo trước|Thanks for the heads-up.
ballpark figure|con số ước chừng|Can you give me a ballpark figure?
bear in mind|ghi nhớ, lưu ý|Bear in mind that Tet is coming.
push back|phản đối; lùi lại|The client pushed back on the price.
think outside the box|nghĩ khác lối mòn|We need to think outside the box.
win-win|đôi bên cùng có lợi|This is a win-win deal.
follow through|làm đến nơi đến chốn|He always follows through on his promises.
elaborate|giải thích chi tiết|Could you elaborate on that?
clarify|làm rõ|Let me clarify what I mean.
concise|ngắn gọn, súc tích|Please keep the report concise.
articulate|diễn đạt mạch lạc|She is very articulate in meetings.
candid|thẳng thắn|Thank you for your candid opinion.
diplomatic|khéo léo, tế nhị|Try to be diplomatic with the client.
meticulous|tỉ mỉ|He is meticulous about details.
proactive|chủ động|Be proactive, not reactive.
resilient|kiên cường, bền bỉ|Our team is resilient.`
}};

// Ngữ pháp: câu hỏi "câu có ___|đáp án đúng|sai|sai|giải thích"
const GRAMMAR = [
{id:'be',lv:1,t:'Động từ to be (am / is / are)',x:'I → <b>am</b>. He / she / it / một người → <b>is</b>. You / we / they / nhiều người → <b>are</b>.<br>Phủ định: thêm <b>not</b> (I am not, she isn\'t). Câu hỏi: đưa to be lên đầu (<i>Is she your boss?</i>)',
q:`I ___ a sales manager.|am|is|are|Chủ ngữ I đi với am.
My colleagues ___ very friendly.|are|is|am|Nhiều người → are.
___ she your boss?|Is|Are|Am|She → is, đảo lên đầu để hỏi.
The shop ___ not open on Sunday.|is|are|am|The shop = một cái → is.
We ___ from Vietnam.|are|is|be|We → are.`},
{id:'ps',lv:1,t:'Thì hiện tại đơn',x:'Dùng cho thói quen, sự thật, lịch cố định.<br>He / she / it: động từ thêm <b>-s / -es</b> (works, goes).<br>Phủ định, câu hỏi: <b>do / does</b> + động từ nguyên mẫu (<i>She doesn\'t work. Do you like it?</i>)',
q:`She ___ to work by bus.|goes|go|going|She → động từ thêm -es.
I ___ coffee every morning.|drink|drinks|drinking|I → giữ nguyên.
He ___ like spicy food.|doesn't|don't|isn't|He → does not.
___ you work on Saturday?|Do|Does|Are|You → Do.
Our team ___ ten shops a day.|visits|visit|visiting|Our team = một nhóm → thêm -s.`},
{id:'can',lv:1,t:'Can / can\'t',x:'<b>can + động từ nguyên mẫu</b>: không thêm to, không thêm -s.<br><i>She can speak English. Can you help me? I can\'t come.</i>',
q:`I can ___ English a little.|speak|to speak|speaks|Sau can là động từ nguyên mẫu.
___ you help me, please?|Can|Do|Are|Nhờ vả lịch sự: Can you…?
She can't ___ today.|come|comes|to come|Sau can't: nguyên mẫu.
He ___ drive a car. He is too young.|can't|doesn't can|not can|Phủ định của can là can't.`},
{id:'there',lv:1,t:'There is / There are',x:'<b>There is</b> + danh từ số ít / không đếm được. <b>There are</b> + danh từ số nhiều.<br>Câu hỏi: <i>Is there…? Are there…?</i>',
q:`There ___ a big fridge in the shop.|is|are|be|a fridge → số ít.
There ___ five people in my team.|are|is|has|five people → số nhiều.
___ there a bank near here?|Is|Are|Has|a bank → Is there.
There aren't ___ customers today.|many|much|a|customers đếm được → many.`},
{id:'prep',lv:1,t:'Giới từ thời gian: in / on / at',x:'<b>at</b> + giờ (at 9 o\'clock, at night). <b>on</b> + thứ, ngày (on Monday, on 5 May). <b>in</b> + tháng, năm, buổi (in May, in 2026, in the morning).',
q:`The meeting is ___ 9 o'clock.|at|on|in|Giờ → at.
I was born ___ 1990.|in|on|at|Năm → in.
See you ___ Monday.|on|in|at|Thứ → on.
I go running ___ the morning.|in|on|at|Buổi → in the morning.
We close ___ Christmas Day.|on|in|at|Một ngày cụ thể → on.`},
{id:'art',lv:1,t:'Mạo từ a / an / the',x:'<b>a</b> trước âm phụ âm, <b>an</b> trước âm nguyên âm (an idea, an hour). <b>the</b> khi cả hai bên đều biết đang nói vật nào.',
q:`I have ___ idea.|an|a|the|idea bắt đầu bằng âm nguyên âm.
She is ___ manager at a big company.|a|an|the|Nghề nghiệp: a/an; manager bắt đầu bằng phụ âm.
Can you close ___ door, please?|the|a|an|Cửa cụ thể cả hai đều biết.
It takes ___ hour to get there.|an|a|the|hour đọc là /aʊə/, h câm → an.`},

{id:'past',lv:2,t:'Thì quá khứ đơn',x:'Việc đã xong trong quá khứ (yesterday, last week, ago).<br>Động từ thêm <b>-ed</b> hoặc dùng cột 2 (go → went).<br>Phủ định, câu hỏi: <b>did</b> + nguyên mẫu (<i>I didn\'t go. Did you call?</i>)',
q:`I ___ the report yesterday.|sent|send|sends|yesterday → quá khứ: sent.
We ___ our target last month.|reached|reach|reaching|last month → quá khứ.
She didn't ___ to the meeting.|come|came|comes|Sau didn't: nguyên mẫu.
___ you call the customer?|Did|Do|Were|Hỏi quá khứ: Did.
They ___ to Da Nang two years ago.|went|go|gone|go → went (cột 2).`},
{id:'cont',lv:2,t:'Thì hiện tại tiếp diễn',x:'<b>am / is / are + V-ing</b>: việc đang xảy ra lúc này, hoặc kế hoạch gần đã sắp xếp (<i>We are meeting the client tomorrow</i>).',
q:`I'm ___ a report right now.|writing|write|wrote|right now → V-ing.
Look! It ___.|is raining|rains|rain|Đang xảy ra → is raining.
What ___ you doing?|are|do|is|you → are.
We ___ the client tomorrow at 10.|are meeting|meets|met|Lịch hẹn đã sắp xếp → hiện tại tiếp diễn.`},
{id:'fut',lv:2,t:'Will và be going to',x:'<b>will</b>: quyết định ngay lúc nói, lời hứa, dự đoán chung.<br><b>be going to</b>: kế hoạch đã định trước, dự đoán có dấu hiệu rõ.',
q:`The phone is ringing. I ___ answer it.|will|am going to|going to|Quyết định ngay lúc nói → will.
We ___ open a new distributor next month. It's all planned.|are going to|will be|go|Kế hoạch có sẵn → going to.
Look at those clouds! It ___ rain.|is going to|will be|rains|Có dấu hiệu → going to.
Don't worry, I ___ help you.|will|am|going|Lời hứa → will.`},
{id:'comp',lv:2,t:'So sánh hơn và so sánh nhất',x:'Từ ngắn: <b>-er / the -est</b> (cheaper, the cheapest). Từ dài: <b>more / the most</b> (more expensive).<br>Bất quy tắc: good → better → the best; bad → worse → the worst.',
q:`This product is ___ than that one.|cheaper|more cheap|cheapest|cheap ngắn → cheaper.
Our new beer is ___ popular than the old one.|more|most|much|popular dài → more.
She is the ___ seller in the team.|best|better|goodest|good → the best.
Today is ___ than yesterday.|hotter|more hot|hoter|hot → hotter (gấp đôi t).
This is the ___ expensive option.|most|more|much|So sánh nhất từ dài → the most.`},
{id:'count',lv:2,t:'Much / many / a few / a little',x:'<b>many, a few</b> + danh từ đếm được số nhiều. <b>much, a little</b> + danh từ không đếm được (time, money, water).',
q:`How ___ shops did you visit?|many|much|lot|shops đếm được.
We don't have ___ time.|much|many|few|time không đếm được.
There are ___ problems, but nothing serious.|a few|a little|much|problems đếm được → a few.
Can I have ___ water, please?|a little|a few|many|water không đếm được.`},
{id:'pp',lv:2,t:'Hiện tại hoàn thành (cơ bản)',x:'<b>have / has + V3</b>: trải nghiệm, việc vừa xong, việc kéo dài đến nay.<br>Hay đi với: ever, never, already, just, yet, for, since.',
q:`I have ___ been to Singapore.|never|ever|yet|Câu khẳng định mang nghĩa phủ định → never.
She has ___ finished the report.|just|yet|ever|Vừa mới → just.
Have you ___ tried this beer?|ever|never|already yet|Hỏi trải nghiệm → ever.
They ___ worked here for five years.|have|has|are|They → have.
He ___ already left.|has|have|is|He → has.`},

{id:'ppps',lv:3,t:'Hiện tại hoàn thành hay quá khứ đơn',x:'Có <b>thời điểm cụ thể</b> trong quá khứ (yesterday, in 2020, last week) → <b>quá khứ đơn</b>.<br>Kéo dài đến nay, không rõ lúc nào (since, for, so far, this year) → <b>hiện tại hoàn thành</b>.',
q:`I ___ here since 2018.|have worked|worked|work|since → hiện tại hoàn thành.
We ___ the contract last Friday.|signed|have signed|sign|last Friday → quá khứ đơn.
Sales ___ by 15% so far this year.|have increased|increased|increase|so far → hiện tại hoàn thành.
When ___ you start this job?|did|have|do|When hỏi thời điểm → quá khứ đơn.
I ___ him for ten years.|have known|know|knew|Kéo dài đến nay → have known.`},
{id:'cond12',lv:3,t:'Câu điều kiện loại 1 và loại 2',x:'<b>Loại 1</b> (có thể xảy ra): If + hiện tại đơn, <b>will</b> + V.<br><b>Loại 2</b> (giả định ở hiện tại): If + quá khứ đơn, <b>would</b> + V. Dùng <b>were</b> cho mọi ngôi.<br><b>unless</b> = if … not.',
q:`If it rains, we ___ the event.|will cancel|would cancel|cancelled|Có thể xảy ra → loại 1.
If I ___ you, I would accept the offer.|were|am|will be|Giả định → If I were you.
If we lower the price, sales ___ increase.|will|would|are|Loại 1 → will.
If I had more time, I ___ learn French.|would|will|can't|Loại 2 → would.
We won't finish on time unless we ___ now.|start|will start|started|Mệnh đề unless dùng hiện tại đơn.`},
{id:'passive',lv:3,t:'Câu bị động',x:'<b>be + V3</b>. Dùng khi người làm không quan trọng hoặc không rõ.<br><i>The goods are delivered every Monday. The meeting was moved.</i>',
q:`The goods ___ every Monday.|are delivered|deliver|are deliver|Hàng được giao → bị động.
The meeting ___ to Friday.|was moved|moved|is move|Cuộc họp bị dời (quá khứ).
This beer ___ in Vietnam.|is made|makes|is making|Bia được sản xuất.
The report must ___ by noon.|be finished|finish|finished|must + be + V3.
Three new outlets ___ last week.|were opened|opened|are opened|last week → were + V3.`},
{id:'modal',lv:3,t:'Should / must / have to',x:'<b>should</b>: lời khuyên. <b>must</b>: bắt buộc (người nói thấy cần). <b>have to</b>: bắt buộc do quy định.<br><b>don\'t have to</b>: không cần. <b>mustn\'t</b>: cấm.',
q:`You ___ see a doctor. You look sick.|should|must to|have|Lời khuyên → should.
You ___ smoke in the warehouse. It's forbidden.|mustn't|don't have to|shouldn't to|Cấm → mustn't.
Tomorrow is a holiday, so we ___ work.|don't have to|mustn't|haven't|Không cần → don't have to.
Drivers ___ wear a helmet by law.|have to|should to|has to|Quy định → have to (drivers số nhiều).`},
{id:'ger',lv:3,t:'V-ing hay to V',x:'Sau <b>enjoy, avoid, finish, mind, suggest, look forward to</b> → V-ing.<br>Sau <b>want, decide, plan, need, hope, agree</b> → to V.',
q:`I enjoy ___ with customers.|talking|to talk|talk|enjoy + V-ing.
We decided ___ a new distributor.|to choose|choosing|choose|decide + to V.
I look forward to ___ you.|meeting|meet|to meet|look forward to + V-ing.
Would you mind ___ the window?|opening|to open|open|mind + V-ing.
She wants ___ her English.|to improve|improving|improve|want + to V.`},
{id:'rel',lv:3,t:'Mệnh đề quan hệ who / which / that / where',x:'<b>who</b>: người. <b>which</b>: vật. <b>that</b>: người hoặc vật (không dùng sau dấu phẩy). <b>where</b>: nơi chốn.',
q:`The man ___ called you is my boss.|who|which|where|Người → who.
This is the shop ___ sells the most beer.|which|who|where|Vật làm chủ ngữ → which.
That's the restaurant ___ we had dinner.|where|which|who|Nơi chốn → where.
The report ___ you sent was very useful.|that|who|where|Vật → that/which.`},

{id:'cond3',lv:4,t:'Câu điều kiện loại 3',x:'Giả định ngược với quá khứ: If + <b>had V3</b>, <b>would have V3</b>.<br><i>If we had started earlier, we would have finished.</i>',
q:`If we had started earlier, we ___ the deadline.|would have met|would meet|met|Loại 3 → would have V3.
If she ___ the email, she would have known.|had read|read|would read|Mệnh đề if: had V3.
I wouldn't have been late if I ___ the bus.|hadn't missed|didn't miss|wouldn't miss|had not + V3.
If they had lowered the price, we ___ the deal.|might have won|might win|won|might have V3 cũng là loại 3.`},
{id:'reported',lv:4,t:'Câu tường thuật',x:'Lùi thì: is → <b>was</b>, will → <b>would</b>, can → <b>could</b>, have done → <b>had done</b>.<br>Mệnh lệnh: tell sb <b>to V</b>. Câu hỏi yes/no: asked <b>if</b> + S + V.',
q:`He said that he ___ busy.|was|is|has been|is lùi thành was.
She told me she ___ call me the next day.|would|will|is going|will → would.
The customer asked if we ___ deliver on Sunday.|could|can|are|can → could.
He said he ___ already sent the file.|had|has|have|has sent → had sent.
My boss told me ___ the report again.|to check|check|checking|tell sb to V.`},
{id:'pastperf',lv:4,t:'Quá khứ hoàn thành',x:'<b>had + V3</b>: việc xảy ra <b>trước</b> một việc khác trong quá khứ.<br><i>When I arrived, the meeting had already started.</i>',
q:`When I arrived, the meeting ___.|had already started|already started|has already started|Họp bắt đầu trước khi tôi đến.
She ___ never seen snow before she went to Japan.|had|has|was|Trước một mốc quá khứ → had.
After we ___ the contract, we celebrated.|had signed|have signed|signing|Ký trước, ăn mừng sau.
By 2020, he ___ in sales for ten years.|had worked|has worked|works|By + mốc quá khứ → had V3.`},
{id:'causative',lv:4,t:'Thể sai khiến: have / get something done',x:'<b>have / get + vật + V3</b>: nhờ / thuê người khác làm.<br><i>I had my car repaired. We need to get the signs printed.</i>',
q:`I had my car ___ yesterday.|repaired|repair|to repair|have + vật + V3.
We need to get the signs ___ before Tet.|printed|print|printing|get + vật + V3.
She's having her hair ___ tomorrow.|cut|to cut|cutting|cut (V3 = cut).
You should get the fridge ___.|checked|check|to check|get + vật + V3.`},
{id:'contrast',lv:4,t:'Although / despite / however',x:'<b>although</b> + mệnh đề (S + V). <b>despite / in spite of</b> + danh từ hoặc V-ing.<br><b>However</b>, đứng đầu câu mới, có dấu phẩy.',
q:`___ the rain, we visited all the stores.|Despite|Although|However|the rain là danh từ → despite.
___ it was raining, we visited all the stores.|Although|Despite|In spite of|it was raining là mệnh đề → although.
Sales were good. ___, profit was low.|However|Although|Despite|Đầu câu mới + dấu phẩy → However.
In spite of ___ tired, she finished the report.|being|she was|be|in spite of + V-ing.`},
{id:'wish',lv:4,t:'Wish / if only',x:'Ước ở hiện tại: wish + <b>quá khứ đơn</b> (I wish I had more time).<br>Ước về quá khứ: wish + <b>had V3</b>. Ước có khả năng: wish + <b>could</b>.',
q:`I wish I ___ more time.|had|have|will have|Ước hiện tại → quá khứ đơn.
I wish I ___ that mistake yesterday.|hadn't made|didn't make|don't make|Ước về quá khứ → had V3.
If only we ___ more staff now.|had|have|would have had|now → quá khứ đơn.
She wishes she ___ speak English fluently.|could|can|will|Khả năng → could.`},

{id:'inv',lv:5,t:'Đảo ngữ nhấn mạnh',x:'Khi <b>Never, Rarely, Not only, No sooner, Only when</b> đứng đầu câu → đảo trợ động từ lên trước chủ ngữ.<br><i>Never have we seen such results. No sooner had we… than…</i>',
q:`Never ___ such strong results.|have we seen|we have seen|we saw|Never đầu câu → đảo.
Not only ___ the target, but we also beat last year.|did we reach|we reached|we did reach|Not only đầu câu → did we.
No sooner had we launched the product ___ demand exploded.|than|when|then|No sooner … than.
Only when the data came in ___ the problem.|did we understand|we understood|we did understand|Only when … → đảo ở mệnh đề chính.
Rarely ___ a customer complain about quality.|does|do|is|Rarely + does + S + V.`},
{id:'mixed',lv:5,t:'Câu điều kiện hỗn hợp',x:'Quá khứ ảnh hưởng hiện tại: If + <b>had V3</b>, <b>would + V</b> (now).<br>Hiện tại ảnh hưởng quá khứ: If + <b>quá khứ đơn</b>, <b>would have V3</b>.',
q:`If we had invested earlier, we ___ market leader now.|would be|would have been|will be|now → would be.
If I weren't so busy, I ___ joined you yesterday.|would have|would|will have|yesterday → would have V3.
If she had taken the job, she ___ in Singapore now.|would be living|would have lived|will live|now → would be.
We wouldn't be in this situation if we ___ the warnings.|had heeded|heeded|have heeded|Hành động quá khứ → had V3.`},
{id:'cleft',lv:5,t:'Câu chẻ (nhấn mạnh)',x:'<b>It is / was … that / who …</b> để nhấn mạnh một thành phần.<br><b>What … is / was …</b>: <i>What we need is a clear plan.</i>',
q:`It was the distributor ___ caused the delay.|that|what|which it|It was … that.
___ we need is a clear plan.|What|That|Which|What … is.
It is not the price ___ matters most, but the service.|that|what|where|It is … that.
What surprised me ___ the speed of growth.|was|were|it was|What-clause là chủ ngữ số ít → was.`},
{id:'subj',lv:5,t:'Thức giả định sau suggest / recommend / insist',x:'<b>suggest / recommend / insist / demand / it is essential that</b> + S + <b>động từ nguyên mẫu</b> (không chia, không thêm -s).',
q:`I recommend that he ___ the training.|attend|attends|attended|Giả định → nguyên mẫu.
The client insisted that the goods ___ delivered by Friday.|be|are|were|Giả định → be.
It is essential that every rep ___ the new policy.|follow|follows|followed|Nguyên mẫu, không thêm -s.
She suggested that we ___ the launch.|postpone|postponed|postponing|suggest that + S + V nguyên mẫu.`},
{id:'part',lv:5,t:'Mệnh đề phân từ',x:'<b>V-ing</b> (chủ động), <b>V3</b> (bị động), <b>Having V3</b> (xảy ra trước) để rút gọn mệnh đề.<br><i>Having finished the report, she sent it. Founded in 1873, the brewery…</i>',
q:`___ the report, she sent it to the director.|Having finished|Finished|Being finish|Xong trước rồi mới gửi → Having V3.
___ in 1873, the brewery is one of the oldest.|Founded|Founding|Having founding|Được thành lập → V3.
___ the data, we realised the mistake.|Analysing|Analysed|To analysed|Chủ động, cùng lúc → V-ing.
The products ___ last week have sold out.|delivered|delivering|deliver|Được giao → V3.`},
{id:'modalpast',lv:5,t:'Should have / must have / could have',x:'<b>should have V3</b>: lẽ ra nên. <b>must have V3</b>: chắc hẳn đã. <b>could have V3</b>: đã có thể. <b>can\'t have V3</b>: chắc chắn không.',
q:`You ___ told me earlier. Now it's too late.|should have|must have|would|Lẽ ra nên → should have.
He isn't answering. He ___ left already.|must have|should have|can have|Suy đoán chắc chắn → must have.
We ___ won the deal, but we didn't try hard enough.|could have|must have|should|Đã có thể → could have.
She ___ seen the email; she was on holiday.|can't have|mustn't have|shouldn't have|Chắc chắn không → can't have.`}
];

// Bài đọc: câu hỏi "câu hỏi|đúng|sai|sai"
const READING = [
{id:'r1a',lv:1,t:'My day',p:`My name is Nam. I am a sales rep. I work for a beer company in Can Tho. Every day, I get up at six o'clock. I have breakfast and drink a cup of coffee. Then I ride my motorbike to the office. At eight, I meet my team. After the meeting, I visit shops in the city. I talk to the shop owners and take orders. I usually have lunch at a small restaurant near the market. In the afternoon, I visit more shops. I go home at six. In the evening, I watch TV with my family.`,
q:`What is Nam's job?|He is a sales rep.|He is a teacher.|He is a driver.
How does he go to the office?|By motorbike|By bus|On foot
Where does he usually have lunch?|At a restaurant near the market|At home|At the office`},
{id:'r1b',lv:1,t:'A small shop',p:`Mrs. Lan has a small shop in a village. The shop is near a school. She sells drinks, snacks and rice. Her shop opens at six in the morning and closes at ten at night. Many students buy snacks after school. In the evening, men come to buy cold beer. Mrs. Lan has a big fridge. She wants a new sign for her shop. A sales rep will visit her tomorrow.`,
q:`Where is the shop?|Near a school|Near a hospital|In a big city
When does the shop close?|At ten at night|At six in the evening|At noon
What does Mrs. Lan want?|A new sign|A new fridge|A new house`},
{id:'r1c',lv:1,t:'The weekend',p:`On Saturday, Hoa does not work. She gets up late, at eight o'clock. She cleans her house and cooks lunch. In the afternoon, she goes to the park with her children. They play games and eat ice cream. On Sunday, Hoa visits her parents. Her mother cooks a big dinner for the family. Hoa loves her weekends because she can rest and be with her family.`,
q:`What time does Hoa get up on Saturday?|At eight o'clock|At six o'clock|At ten o'clock
Where does she go on Saturday afternoon?|To the park|To the office|To the market
Why does Hoa love weekends?|She can rest and be with her family|She can work more|She can go shopping alone`},
{id:'r2a',lv:2,t:'An email from the boss',p:`Hi team,

Thank you for your hard work last month. Our sales were 8% higher than in October, and we reached our target in four of five areas. Well done!

Next week, we will start a new promotion for Tet. Every shop that orders ten cases will receive one free case. Please visit all your key shops before Wednesday and explain the promotion to them.

We will have a short meeting on Monday at 8 a.m. to discuss the plan. Please bring your list of shops.

Best regards,
Minh`,
q:`How much higher were sales than in October?|8%|10%|4%
What will a shop get if it orders ten cases?|One free case|A 10% discount|A free fridge
What should the team bring to the meeting?|A list of shops|Their laptops|A report about October`},
{id:'r2b',lv:2,t:'Traffic in the city',p:`Many people in big cities have the same problem: traffic. Every morning, thousands of motorbikes, cars and buses fill the streets. A trip that takes fifteen minutes at night can take one hour at half past seven in the morning. Some people leave home very early to avoid the traffic. Others work from home two or three days a week. The city is building a new metro line, and many people hope it will make travelling easier. However, it is taking a long time to finish.`,
q:`How long can a fifteen-minute trip take in the morning?|One hour|Thirty minutes|Two hours
What do some people do to avoid traffic?|Leave home very early|Sell their motorbikes|Move to the countryside
What is the problem with the metro line?|It is taking a long time to finish|It is too expensive to use|Nobody wants to use it`},
{id:'r3a',lv:3,t:'Winning in rural areas',p:`For many years, beer companies focused on big cities. Recently, however, rural areas have become more important. Incomes in the countryside are rising, and people are buying more branded products. But selling in rural areas is not easy. Shops are small and far apart, roads can be difficult, and many owners prefer cheaper local brands. To succeed, companies need a strong network of distributors and sales reps who visit shops regularly. Good displays, attractive promotions and close relationships with shop owners also make a big difference. Companies that understand local customers will win in the long run.`,
q:`Why have rural areas become more important?|Incomes are rising|Cities have no more shops|Beer is cheaper there
Which challenge is NOT mentioned?|High taxes|Shops are far apart|Owners prefer cheaper brands
What helps companies succeed, according to the text?|Regular visits and good relationships|Lower quality products|Fewer distributors`},
{id:'r3b',lv:3,t:'Working from home',p:`Since 2020, many companies have allowed employees to work from home. Supporters say it saves time and money, because people don't have to travel to the office. Many workers also feel they can concentrate better at home. However, working from home has disadvantages. Some people feel lonely, and it can be hard to separate work from private life. Managers also worry that teamwork and communication suffer. As a result, many companies now use a "hybrid" model, where staff work in the office for part of the week and at home for the rest.`,
q:`What is one advantage of working from home?|It saves travel time|It makes teamwork easier|It is less lonely
What do managers worry about?|Teamwork and communication|Electricity costs|Office rent
What is a "hybrid" model?|Working partly at home and partly in the office|Working only at night|Working for two companies`},
{id:'r3c',lv:3,t:'A complaint',p:`Dear Sir or Madam,

I am writing to complain about my last order (No. 4521). I ordered fifty cases of beer on 3 May, and you promised delivery within two days. However, the goods did not arrive until 9 May, which was too late for a wedding party I had planned. In addition, three cases were damaged.

I have been your customer for five years and I have never had a problem like this before. I would like a refund for the damaged cases and an explanation for the delay. I look forward to your reply.

Yours faithfully,
Tran Van Hung`,
q:`How late was the delivery compared to the promise?|About four days|One day|Two weeks
What does Mr Hung want?|A refund for the damaged cases and an explanation|A new contract|Fifty free cases
How long has he been a customer?|Five years|Two days|Fifty years`},
{id:'r4a',lv:4,t:'The price war',p:`When a competitor cuts its prices, the natural reaction is to do the same. Yet price wars rarely have a winner. Once prices fall, customers come to expect lower prices, and it becomes extremely difficult to raise them again. Margins shrink for everyone in the industry, leaving less money for marketing, innovation and service. Smart companies therefore look for other ways to compete. They may strengthen their brand, improve service to retailers, or offer value that is hard to copy, such as reliable delivery or better in-store display. A price cut can be appropriate in the short term, for example to clear old stock, but it should be a tactic, not a strategy.`,
q:`Why do price wars rarely have a winner?|Margins shrink for everyone|Customers stop buying|The government stops them
What does the writer recommend?|Competing in ways other than price|Always matching competitors' prices|Raising prices quickly
When may a price cut be appropriate?|To clear old stock in the short term|As a long-term strategy|Whenever the brand is strong`},
{id:'r4b',lv:4,t:'Coaching versus telling',p:`Many new managers believe their job is to give instructions. When a team member brings a problem, they immediately provide the answer. While this seems efficient, it can actually slow the team down, because people learn to depend on the manager for every decision. Coaching takes a different approach. Instead of telling, the manager asks questions: What have you tried? What options do you see? What would you do if I weren't here? At first, coaching takes more time. In the long run, however, it builds confidence and problem-solving skills, and it frees the manager to focus on strategic work. The key is to know when to coach and when to simply give direction, for instance in an emergency.`,
q:`Why can giving answers slow the team down?|People learn to depend on the manager|The answers are usually wrong|It takes too long to explain
What does a coaching manager do?|Asks questions|Gives detailed instructions|Avoids meetings
When might it be better simply to give direction?|In an emergency|In every situation|Never`},
{id:'r5a',lv:5,t:'Data-driven sales',p:`Over the past decade, sales organisations have been inundated with data: point-of-sale figures, visit logs, GPS tracks and promotion results. Paradoxically, more data has not always led to better decisions. Many teams produce elaborate dashboards that few people actually use, because the metrics are not tied to concrete actions. The most effective organisations start with a handful of questions that matter (which outlets are at risk, where distribution gaps remain, which promotions genuinely drive incremental volume) and work backwards to the data required. Equally important is the human element: front-line staff must trust the numbers and understand how they will be used. Otherwise, data becomes a tool for surveillance rather than improvement, and engagement suffers.`,
q:`Why are many dashboards rarely used?|The metrics are not linked to actions|They are too expensive|They contain too little data
What approach do the most effective organisations take?|They start with key questions and work backwards|They collect as much data as possible|They rely only on intuition
What risk does the writer mention?|Data may feel like surveillance and reduce engagement|Staff may delete the data|Competitors may steal the data`},
{id:'r5b',lv:5,t:'The paradox of choice',p:`Conventional wisdom holds that offering customers more options increases sales. However, research by psychologists Sheena Iyengar and Mark Lepper suggested otherwise. In a well-known study, shoppers who saw a display of 24 jams were more likely to stop and look, but those who saw only six were far more likely to buy. Too many alternatives can create decision fatigue and the fear of making the wrong choice. For retailers, the implication is not that variety is bad, but that it must be curated. A focused assortment, clear signage and a few highlighted recommendations can make choosing effortless, and effortless choices are more likely to turn into purchases.`,
q:`What did the jam study suggest?|Fewer options led to more purchases|More options led to more purchases|Display size had no effect
What does "curated" most likely mean here?|Carefully selected and organised|Made cheaper|Removed completely
What is the main lesson for retailers?|Make choosing easy with a focused range|Stop selling many products|Use bigger displays`}
];

// Đề viết: k = từ khóa nên dùng, m = bài mẫu
const WRITING = [
{id:'w1a',lv:1,min:30,t:'Giới thiệu bản thân',vi:'Viết 30–50 từ giới thiệu: tên, công việc, nơi sống, gia đình, sở thích.',k:['my name is','I work','I live','I like'],m:`My name is Thinh. I am a sales manager. I work for a beer company. I live in Ho Chi Minh City with my wife and two children. I like football and coffee. I am busy every day, but I love my job.`},
{id:'w1b',lv:1,min:30,t:'Một ngày làm việc',vi:'Viết 30–50 từ về một ngày làm việc bình thường (giờ dậy, đi làm, làm gì, về nhà).',k:['every day','at','then','after'],m:`I get up at six o'clock every day. I drink coffee and then I go to the office by motorbike. At eight, I meet my team. After the meeting, I visit shops and talk to customers. I go home at seven.`},
{id:'w1c',lv:1,min:20,t:'Tin nhắn hẹn cà phê',vi:'Viết tin nhắn 20–40 từ hẹn đồng nghiệp đi uống cà phê: hỏi rảnh không, giờ, địa điểm.',k:['are you free','let\'s','at','see you'],m:`Hi Lan, are you free tomorrow morning? Let's have coffee at the cafe near the office at seven. I want to talk about the new plan. See you tomorrow!`},
{id:'w2a',lv:2,min:40,t:'Email báo đến trễ',vi:'Viết email 40–70 từ báo sếp anh sẽ đến trễ cuộc họp, nêu lý do và khi nào anh đến.',k:['sorry','because','will','meeting'],m:`Dear Mr. Minh,

I'm sorry, but I will be late for the meeting this morning. My car broke down on the way to the office. I will take a taxi and I will arrive at about 9:30. Please start without me.

Best regards,
Thinh`},
{id:'w2b',lv:2,min:50,t:'Cuối tuần vừa rồi',vi:'Kể 50–80 từ về cuối tuần vừa rồi. Dùng thì quá khứ (went, visited, ate…).',k:['last weekend','went','was','then'],m:`Last weekend was great. On Saturday morning, I played football with my friends. Then we had lunch at a small restaurant. In the afternoon, I went to the supermarket with my wife. On Sunday, we visited my parents in Long An. My mother cooked a big dinner. I was tired but happy.`},
{id:'w2c',lv:2,min:40,t:'Email xác nhận đơn hàng',vi:'Viết email 40–70 từ xác nhận đơn hàng của khách: số lượng, ngày giao, cảm ơn.',k:['thank you','order','deliver','please'],m:`Dear Mrs. Lan,

Thank you for your order. I am happy to confirm 20 cases of beer. We will deliver them on Monday morning. Please call me if you need anything else.

Best regards,
Thinh`},
{id:'w3a',lv:3,min:80,t:'Trả lời khách phàn nàn',vi:'Khách phàn nàn giao hàng trễ 4 ngày và 3 thùng bị hư. Viết email 80–120 từ xin lỗi, giải thích, đưa giải pháp.',k:['apologise','because of','refund','ensure'],m:`Dear Mr. Hung,

Thank you for your email, and I sincerely apologise for the late delivery and the damaged cases. The delay was caused by a problem at our warehouse, and the damage happened during transport. This is not the service we want to give you.

We will refund the three damaged cases this week, and I have asked our team to deliver your next order with priority. I will personally follow up to ensure it arrives on time.

Thank you for being our loyal customer for five years.

Yours sincerely,
Thinh`},
{id:'w3b',lv:3,min:80,t:'Báo cáo kết quả tháng',vi:'Viết 80–120 từ báo cáo kết quả bán hàng tháng này: tăng hay giảm bao nhiêu, vì sao, kế hoạch tháng sau.',k:['increased','because','however','next month'],m:`This month, our sales increased by 12% compared to last month, and we achieved 105% of the target. The main reason was the new display program in rural shops. However, two areas were below target because of heavy rain and a competitor's promotion.

Next month, we will focus on these two areas. We plan to visit every key outlet twice a week and offer a small discount for big orders. I am confident we can reach the target in all areas.`},
{id:'w3c',lv:3,min:100,t:'Làm việc ở nhà: ưu và nhược',vi:'Viết 100–150 từ nêu ưu điểm, nhược điểm của làm việc tại nhà và ý kiến của anh.',k:['advantage','disadvantage','however','in my opinion'],m:`Working from home has become common. One advantage is that people save time because they don't have to travel. They can also concentrate better without noise. However, there are some disadvantages. Some people feel lonely, and it is difficult to separate work and family life. Communication in the team can also become weaker.

In my opinion, a mix is the best option. For sales people, visiting customers is essential, so we cannot work from home every day. But one day a week at home for reports and planning can be very useful.`},
{id:'w4a',lv:4,min:120,t:'Đề xuất chương trình Tết',vi:'Viết 120–180 từ đề xuất với sếp một chương trình khuyến mãi Tết: mục tiêu, cách làm, ngân sách, cách đo kết quả.',k:['objective','propose','budget','as a result'],m:`I would like to propose a Tet promotion for rural outlets. The main objective is to increase distribution and volume before the holiday, when demand peaks.

Under the program, each outlet that orders ten cases will receive one free case and a display kit. Sales reps will focus on high-potential outlets that do not yet stock our products.

The estimated budget is 300 million dong, which we can allocate from the unused trade budget of the fourth quarter. We will evaluate the results weekly by tracking the number of new outlets, volume per outlet and display compliance.

As a result, we expect at least 200 new outlets and a 15% increase in volume compared to last Tet. I would be happy to discuss the details in our next meeting.`},
{id:'w4b',lv:4,min:120,t:'Góp ý cho nhân viên chưa đạt',vi:'Viết 120–180 từ (email hoặc lời nói) góp ý mang tính xây dựng cho một nhân viên 2 tháng liền chưa đạt chỉ tiêu.',k:['appreciate','however','support','next steps'],m:`Hi Bao,

I want to start by saying that I appreciate your effort and your good relationships with shop owners. However, your results have been below target for the last two months, and I would like us to work on this together.

When I looked at the data, I noticed that your visits are lower on Mondays and Fridays, and several key outlets have not ordered for three weeks. I believe these are the main areas we can improve.

To support you, I will join your route on Wednesday, and we can practise how to present the new promotion. As next steps, please prepare a list of your top 20 outlets and a visit plan for next week. Let's review your progress together every Friday.

I'm confident you can turn this around.

Thinh`},
{id:'w4c',lv:4,min:150,t:'Có nên cạnh tranh bằng giá?',vi:'Viết 150–200 từ nêu quan điểm: khi đối thủ giảm giá, công ty có nên giảm theo không? Có lập luận và ví dụ.',k:['on the other hand','therefore','for example','in the long run'],m:`When a competitor cuts its prices, many companies feel they must do the same. In my view, this is usually a mistake.

Matching a price cut can protect volume in the short term. On the other hand, it reduces margins and teaches customers to wait for lower prices. Once prices fall, it is very difficult to raise them again. Therefore, a price war often leaves the whole industry weaker.

A better approach is to compete on value. For example, a company can improve delivery, support retailers with better displays, or run targeted promotions for specific outlets instead of cutting the list price. These actions are harder for competitors to copy.

Of course, there are situations where a temporary price cut makes sense, such as clearing old stock. However, in the long run, strong brands win by being different, not by being cheaper.`},
{id:'w5a',lv:5,min:150,t:'Executive summary quý',vi:'Viết executive summary 150–200 từ gửi ban giám đốc: kết quả quý, nguyên nhân chính, rủi ro và đề xuất.',k:['overall','driven by','risk','recommend'],m:`Overall, the region delivered 104% of its volume target in Q4, driven primarily by the rural expansion program, which added 230 new outlets. Urban volume, by contrast, was flat, reflecting intense price competition in modern trade.

Three factors underpinned the result: consistent visit execution, a compelling display incentive, and stronger distributor alignment following the September review. Nevertheless, profitability lagged volume growth, as trade spend rose 9% against a 6% increase in revenue.

The key risks for the coming quarter are a potential competitor price cut ahead of Tet and stock-outs at two distributors with limited warehouse capacity.

I recommend that we (1) shift 15% of urban trade spend to high-ROI rural outlets, (2) secure additional warehouse capacity in advance, and (3) introduce a monthly scorecard linking incentives to both volume and margin. These measures should allow us to sustain momentum while protecting profitability.`},
{id:'w5b',lv:5,min:200,t:'Dữ liệu có làm quản lý tốt hơn?',vi:'Viết bài luận 200–250 từ: dữ liệu có thực sự giúp người quản lý ra quyết định tốt hơn? Phân tích hai mặt và kết luận.',k:['to some extent','nevertheless','given that','in conclusion'],m:`It is widely assumed that more data leads to better management. To some extent, this is true: data allows managers to identify problems early, compare performance objectively and allocate resources where they generate the highest return. A sales manager who can see which outlets have stopped ordering can act before a customer is lost.

Nevertheless, data is only as valuable as the questions it answers. Many organisations collect vast quantities of information but struggle to translate it into action. Dashboards multiply, yet decisions remain driven by habit or hierarchy. Moreover, an excessive focus on metrics can encourage people to optimise the number rather than the underlying goal, and front-line staff may perceive monitoring as a lack of trust.

Given that the benefits depend so heavily on how data is used, the real differentiator is not the volume of data but the discipline around it: a small set of meaningful indicators, clear links to specific actions, and a culture in which numbers are used to coach rather than to blame.

In conclusion, data can make managers significantly better, but only when it is combined with judgement, clear priorities and respect for the people who generate it.`}
];

// Mẫu câu luyện nói (shadowing)
const PHRASES = {
1:["Nice to meet you.","How are you today?","Could you say that again, please?","I'm sorry, I don't understand.","What time is the meeting?","How much is this?","Where is the restroom?","See you tomorrow.","Have a nice weekend.","Can you help me, please?"],
2:["I'm calling about the order from yesterday.","Could you send me the details by email?","I'm afraid I can't make it on Friday.","How about meeting on Monday instead?","Let me check and get back to you.","Sorry to keep you waiting.","Could you speak a little more slowly?","What do you think about this idea?","I'm running a bit late, sorry.","Thanks for your help today."],
3:["Let's get started, shall we?","The main purpose of today's meeting is to review our results.","Could you give me an update on the project?","I see your point, but I have a different opinion.","Just to clarify, do you mean next Monday?","I'll follow up with an email after the meeting.","We're slightly behind schedule because of the rain.","What would you suggest we do?","I'm sorry for the inconvenience.","Let's move on to the next item."],
4:["If we look at the figures, sales in rural areas grew faster than in the city.","I'd like to propose a different approach.","What concerns me is the cost of the program.","Could you walk me through the numbers?","Let me play devil's advocate for a moment.","I appreciate your effort, but the results aren't where they need to be.","Let's agree on the next steps and who is responsible.","That's a fair point; however, we need to consider the risk.","We can't afford to lose momentum now.","I'll take responsibility for this."],
5:["Building on what you said, I think we should also consider the long-term impact.","With all due respect, I see things differently.","The bottom line is that we need to prioritise profitability.","I'd be reluctant to commit to that without further analysis.","Let's not lose sight of the bigger picture.","To put it bluntly, the current approach isn't working.","I take your point, but the data suggests otherwise.","Could we park that and come back to it later?","The trade-off here is between speed and quality.","Let me summarise where we've landed."]
};

// Câu hỏi luyện nói tự do: q|gợi ý tiếng Việt|câu mở đầu mẫu
const SPEAKQ = {
1:["What's your name, and what do you do?|Nói tên, nghề, công ty.|My name is … I work as … at …","Where do you live?|Nói thành phố, sống với ai.|I live in … with …","What do you usually do in the morning?|Kể 3–4 việc buổi sáng.|I usually get up at … Then I …","Do you like your job? Why?|Thích hay không, 1–2 lý do.|Yes, I like my job because …"],
2:["What did you do last weekend?|Dùng thì quá khứ.|Last weekend, I went to … Then I …","Tell me about your team.|Bao nhiêu người, họ làm gì, như thế nào.|My team has … people. They are …","What are your plans for next week?|Dùng going to / will.|Next week, I'm going to …","How do you get to work, and how long does it take?|Phương tiện, thời gian, kẹt xe.|I go to work by … It takes about …"],
3:["Tell me about a problem at work and how you solved it.|Vấn đề – cách làm – kết quả.|Last month, we had a problem with … So I … As a result, …","What are the strengths of your main product?|2–3 điểm mạnh + ví dụ.|Our product has several strengths. First, … Second, …","How do you deal with a difficult customer?|Các bước xử lý.|First, I listen carefully. Then I … Finally, …","What do you think about working from home?|Ưu, nhược, ý kiến riêng.|In my opinion, … However, …"],
4:["How do you motivate a team that is behind target?|Nguyên nhân, hành động, theo dõi.|First, I try to understand why … Then I …","Explain your strategy for growing in rural areas.|Mục tiêu, cách làm, đo lường.|Our main objective is … To achieve this, we …","What makes a promotion effective?|Tiêu chí + ví dụ thực tế.|In my experience, an effective promotion is … For example, …","Describe a decision you regret and what you learned.|Dùng should have / if I had…|A few years ago, I decided to … In hindsight, I should have …"],
5:["How should companies balance short-term results with long-term brand building?|Hai mặt, kết luận có điều kiện.|It's a genuine trade-off. On the one hand, … On the other hand, …","What role should data play in managing people?|Lợi ích, rủi ro, quan điểm.|Data is crucial, provided that … Nevertheless, …","Pitch a new idea to senior management in one minute.|Vấn đề – giải pháp – lợi ích – đề nghị.|I'd like to propose … The problem is … What I recommend is …","How would you handle a stakeholder who strongly disagrees with you?|Lắng nghe, tìm điểm chung, đi đến thống nhất.|First, I would try to understand their concerns … Building on that, …"]
};
