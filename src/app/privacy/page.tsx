import Link from "next/link";

export const metadata = { title: "Privacy | Soten" };
export default function Privacy() {
  return (
    <main className="legal"><Link href="/">Back to Soten</Link><h1>Privacy</h1>
      <p>If you leave your email, we use it to send you occasional emails from Soten. We use Kit to store it and send them. You can unsubscribe from any email.</p>
      <p>If you book a call, Cal.com handles the details you enter so the call can happen. The booking calendar loads from Cal.com when you reach it on the page, and Cal.com may set its own cookies.</p>
      <p>This site is hosted by Vercel, which processes basic request data such as your IP address to serve the page.</p>
    </main>
  );
}
