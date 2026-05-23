import { SignIn } from "@clerk/nextjs";

export default function Page() {
  return (
    <div className="grid min-h-[80vh] place-items-center px-6 py-12">
      <SignIn />
    </div>
  );
}
