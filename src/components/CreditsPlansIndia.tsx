'use client';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardFooter } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import axios from 'axios';
import { cashfree } from '@/utils';
import { useSession } from 'next-auth/react';
import { useRouter } from 'next/navigation';

interface Plan {
  id: string;
  planName: string;
  price: number;
  credits: number;
  save: number;
  totalCredits: number;
  isMostPopular?: boolean;
  buttonVariant?: 'default' | 'outline';
  highlight?: boolean;
  actionLink?: string; // Optional: link for the button
}

const plansData: Plan[] = [
  {
    id: '$2',
    planName: '$2',
    price: 171,
    credits: 16,
    save: 0,
    totalCredits: 16,
    buttonVariant: 'outline',
    actionLink: '/contact/enterprise',
  },
  {
    id: '$5',
    planName: '$5',
    price: 429,
    credits: 40,
    save: 2,
    totalCredits: 42,
    buttonVariant: 'outline',
    actionLink: '/contact/enterprise',
  },
  {
    id: '$15',
    planName: '$15',
    price: 1299,
    credits: 120,
    save: 6,
    totalCredits: 126,
    buttonVariant: 'outline',
    actionLink: '/contact/enterprise',
  },
  {
    id: '$25',
    planName: '$25',
    price: 2149,
    credits: 400,
    save: 10,
    totalCredits: 410,
    isMostPopular: true,
    buttonVariant: 'default',
    highlight: true,
    actionLink: '/demo/pro',
  },
  {
    id: '$50',
    planName: '$50',
    price: 4129,
    credits: 700,
    save: 20,
    totalCredits: 720,
    buttonVariant: 'outline',
    actionLink: '/contact/enterprise',
  },
  {
    id: '$100',
    planName: '$100',
    price: 8549,
    credits: 1500,
    save: 40,
    totalCredits: 1540,
    buttonVariant: 'outline',
    actionLink: '/contact/enterprise',
  },
  {
    id: '$150',
    planName: '$150',
    price: 12849,
    credits: 2100,
    save: 60,
    totalCredits: 2160,
    buttonVariant: 'outline',
    actionLink: '/contact/enterprise',
  },
  {
    id: '$200',
    planName: '$200',
    price: 17119,
    credits: 3300,
    save: 80,
    totalCredits: 3380,
    buttonVariant: 'outline',
    actionLink: '/contact/enterprise',
  },

];

const CreditPlansIndia = () => {

  const router = useRouter();

  const { data: session, status } = useSession()
  const userAuthenticated = status

  async function handlePlanButtonClick(plan: Plan) {

    if (userAuthenticated != "authenticated") {
      router.push('/login')
      return
    }

    const data = {
      order_amount: plan.price, customer_id: session?.user.id, customer_phone: "9898989898", credits: plan.totalCredits
    }

    const res = await axios.post(`${process.env.NEXT_PUBLIC_API_URL}/api/cashfreePayment`, data)
    const paymentSessionId = res.data.data.payment_session_id
    // console.log("This is response in pricing page: ", paymentSessionId)


    let checkoutOptions = {
      paymentSessionId: paymentSessionId,
      returnUrl: `${process.env.NEXT_PUBLIC_API_URL}/dashboard`,
    };


    const response = cashfree.checkout(checkoutOptions)

    // console.log("This is cashfree checkout page response", response)

  };

  return (
    <section className="py-1 md:py-1 mb-10 flex flex-col items-center mt-20">
      <div className="container mx-auto px-4">
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6 lg:gap-8 items-stretch justify-center">
          {plansData.map((plan) => {
            return (
              <Card
                key={plan.id}
                className={`flex flex-col w-full max-w-md mx-auto ${plan.highlight ? 'bg-slate-800 relative border-2 border-blue-600' : 'bg-slate-900 border border-slate-700'
                  } text-white rounded-xl shadow-xl overflow-hidden relative`}
              >
                {plan.isMostPopular && (
                  <div className="absolute h-6 m-auto translate-11/12 -top-1">
                    <Badge
                      variant="default"
                      className=" m-auto bg-blue-600 text-white px-3 py-1 text-xs font-semibold rounded-full z-10"
                    >
                      MOST POPULAR
                    </Badge>
                  </div>
                )}
                <CardHeader className={`pt-8 ${plan.isMostPopular && !plan.highlight ? 'pt-10' : ''} ${plan.highlight ? 'pb-4' : 'pb-6'}`}>
                  <CardTitle className="text-4xl mt-5 sm:text-5xl font-extrabold text-center justify-center gap-2 flex">
                    {plan.planName}
                  </CardTitle>
                </CardHeader>
                <CardContent className="flex-grow text-xl px-6">
                  <div className="text-center items-center justify-center gap-2 font-semibold flex flex-col">
                    <span>Credits:</span>
                    <span className="text-xl items-center flex gap-2 font-bold text-center">{plan.credits}
                      {plan.save != 0 && <span className=" text-blue-400">+ {plan.save} Extra</span>}
                    </span>
                  </div>
                </CardContent>
                <CardFooter className="mt-auto pb-8 pt-6 px-6">
                  <Button
                    className={`w-full hover:cursor-pointer text-md sm:text-lg py-3 ${plan.highlight
                      ? 'bg-blue-600 hover:bg-blue-700 text-white '
                      : 'bg-white  hover:bg-slate-200'
                      } ${plan.buttonVariant === 'outline' && !plan.highlight ? 'border border-slate-300' : ''}`}
                    onClick={() => handlePlanButtonClick(plan)}
                    variant={plan.buttonVariant}
                  >
                    Buy now
                    <span className="ml-2">→</span>
                  </Button>
                </CardFooter>
              </Card>
            );
          })}
        </div>
      </div>
    </section>
  );
}

export default CreditPlansIndia