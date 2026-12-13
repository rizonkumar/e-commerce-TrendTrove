import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import { z } from "zod";
import { Button } from "@/components/ui/Button";
import { InputField } from "@/components/ui/Field";

const schema = z.object({ email: z.email("Enter a valid email address") });

export const NewsletterForm = () => {
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm({ resolver: zodResolver(schema) });

  const onSubmit = handleSubmit(() => {
    reset();
    toast.success("You're on the list", {
      description: "This is a demo store, so no emails will actually be sent.",
    });
  });

  return (
    <section className="mt-20 grid gap-8 border-t border-ink pt-10 lg:grid-cols-12">
      <div className="space-y-3 lg:col-span-6">
        <h2 className="display text-2xl sm:text-3xl">First look at new drops</h2>
        <p className="max-w-md text-muted">
          One email when a new edit lands, and 10% off your first order with WELCOME10.
        </p>
      </div>
      <form
        onSubmit={onSubmit}
        noValidate
        className="flex flex-col gap-3 sm:flex-row sm:items-start lg:col-span-6"
      >
        <InputField
          label="Email address"
          type="email"
          autoComplete="email"
          placeholder="you@example.com"
          error={errors.email?.message}
          className="flex-1"
          {...register("email")}
        />
        <Button type="submit" size="md" className="sm:mt-[1.625rem]">
          Subscribe
        </Button>
      </form>
    </section>
  );
};
