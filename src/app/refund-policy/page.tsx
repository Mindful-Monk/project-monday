import Footer from "@/components/Footer";
import Header from "@/components/Header";
import React from "react";

const RefundPolicy = () => {
  return (
    <div className="px-6 md:px-20 lg:px-32 flex flex-col  pb-16 pt-5 space-y-16">
      <Header />
      <header className="border-b pb-4 mb-6">
        <h1 className="text-3xl font-bold">Cancellation and Refund Policy</h1>
        <p className="text-sm text-gray-600">Last updated on June 1, 2025</p>
      </header>

      <section className="mt-8">
        <h2 className="text-2xl font-bold mb-4">1. Refund Eligibility</h2>
        <p className="mb-4">
          At <strong>Neamx</strong>, we strive to ensure our users are satisfied with the services provided. Refunds are applicable only under specific conditions and are processed fairly and transparently:
        </p>
        <ul className="list-disc ml-6 mb-4">
          <li>
            <strong>Unused Credits:</strong> You are eligible for a refund of any unused paid credits remaining in your account at the time of the request.
          </li>
          <li>
            <strong>Non-Refundable Items:</strong> Used credits, free trial credits, and promotional bonuses are non-refundable.
          </li>
        </ul>

        <h2 className="text-2xl font-bold mb-4">2. Cancellation Policy</h2>
        <p className="mb-4">
          You may cancel your usage of <strong>Neamx</strong> services at any time. Please note that cancellations do not automatically trigger refunds unless you have eligible unused paid credits.
        </p>

        <h2 className="text-2xl font-bold mb-4">3. Refund Process</h2>
        <p className="mb-4">To initiate a refund request:</p>
        <ol className="list-decimal ml-6 mb-4">
          <li>
            Contact our support team at <a href="mailto:support@neamx.com" className="text-blue-600 underline">support@neamx.com</a>.
          </li>
          <li>
            Include your account email and details of any remaining unused credits.
          </li>
          <li>
            Approved refunds will be processed within 7–10 business days and returned to your original payment method.
          </li>
        </ol>

        <h2 className="text-2xl font-bold mb-4">4. Disputes and Chargebacks</h2>
        <p className="mb-4">
          If you dispute a charge or file a chargeback without first contacting our support team, your Neamx account may be temporarily suspended. We encourage resolving all concerns with us directly first.
        </p>

        <h2 className="text-2xl font-bold mb-4">5. Policy Changes</h2>
        <p className="mb-4">
          <strong>Neamx</strong> reserves the right to modify this Cancellation and Refund Policy at any time. Updates will be posted on this page, and we advise reviewing it periodically.
        </p>

        <h2 className="text-2xl font-bold mb-4">6. Disclaimer</h2>
        <p>
          <strong>Neamx</strong> is not responsible for delays or failures caused by payment processors, banking institutions, or other third-party systems involved in the transaction process.
        </p>
      </section>

      <footer className="border-t pt-4 mt-6 text-sm text-gray-500">
        <p>
          By using Neamx, you agree to abide by this policy. For further questions or assistance, contact us at <a href="mailto:support@neamx.com" className="underline">support@neamx.com</a>.
        </p>
      </footer>
      {/* <Footer/> */}
    </div>
  );
};

export default RefundPolicy;
