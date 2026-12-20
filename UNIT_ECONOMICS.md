# Unit economics

All figures are in US dollars because LLM providers bill in dollars and the brief sets the target in dollars. Every number below is an assumption I chose, not a measured result. The point is to show which numbers have to be true.

## What a customer is worth to Meterline

Meterline sells committed LLM capacity at 20% off list price.

- Assumption: a typical customer found through the tool has a list price bill of 5,000 dollars a month. That is the size where savings pass the 1,000 dollar line that triggers the call offer.
- They pay Meterline 80% of list, which is 4,000 dollars a month, or 48,000 dollars a year in revenue.
- Assumption: Meterline buys its committed capacity at about 30% off list. Its cost for this customer is 3,500 dollars a month, so it keeps 500 dollars a month. That is a gross margin of 12.5% of revenue, or 6,000 dollars a year.
- Assumption: contracts are for 12 months and 70% of customers renew. The average customer then stays about 3.3 years, because 1 divided by the 30% who leave each year is 3.3.
- Lifetime gross profit per customer is 6,000 a year times 3.3 years, about 20,000 dollars.

That 20,000 dollars is the most Meterline should ever spend to win one customer, and in practice it should spend less than a third of it.

## Cost to get a customer, by channel

| Channel | What it costs | Customers per month, assumed | Cost per customer |
|---|---|---|---|
| Content and search | About 2,000 dollars a month of writing time | 1 | 2,000 dollars |
| Community launches, HN, Reddit, Product Hunt | About 1,000 dollars a month of founder time | 0.5 | 2,000 dollars |
| Shared reports and the receipt image | Almost nothing once built | 0.5 | close to 0 |
| Direct outreach with a pre-filled report | About 3,000 dollars a month of sales time | 1 | 3,000 dollars |
| Paid search, later | Assume 10 dollars a click and 1 customer per 1,000 clicks | | 10,000 dollars |

The free tool makes the first four cheap because the report does the selling. Paid search only works if the lifetime value goes up, so it waits.

## The funnel the business needs

- Report to saved email: 20%
- Saved email to booked call: 15%. Only people saving over 1,000 dollars a month are offered a call, so this rate is about that group.
- Call to paying customer: 20%

So one paying customer needs 5 calls, which needs about 33 saved emails, which needs about 170 finished reports. If a third of visitors finish a report, that is about 500 visitors per customer.

## What has to be true for 1M dollars ARR in 18 months

1M dollars a year in revenue at 48,000 dollars per customer is 21 customers.

Getting 21 customers in 18 months is about 1.2 new customers a month. Working back through the funnel, that is 6 calls, 40 saved emails, 200 reports and 600 visitors a month. That traffic is very reachable.

The harder truth is margin. 21 customers at 500 dollars a month of gross profit each is only about 126,000 dollars a year of gross profit. So 1M of ARR is easy to reach on revenue but thin on profit. For the business to be healthy, one of these has to be true:

1. Bigger customers. At 20,000 dollars a month of list spend, 6 customers make 1M ARR.
2. A better buying discount for Meterline, so the margin is closer to 20% than 12.5%.
3. Charging for the gateway routing on top of the capacity, since that is where most of the savings in the tool come from.

The number to watch first is call to paying customer. If it is under 10%, the plan needs twice the traffic, and the tool should send fewer people to a call and more to a self-serve sign-up.
