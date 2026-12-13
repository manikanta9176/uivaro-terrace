import { Form } from "../ui/Form";
import { Field } from "../ui/Field";
export function Newsletter({
  title,
  subscribe,
  success,
}: {
  title: string;
  subscribe: (email: string) => Promise<void>;
  success: string;
}) {
  return (
    <section>
      <h3>{title}</h3>
      <Form
        submitLabel="Subscribe"
        save={(data) => subscribe(String(data.get("email")).trim())}
        success={success}
      >
        <Field
          label="Email address"
          name="email"
          type="email"
          required
          autoComplete="email"
        />
      </Form>
    </section>
  );
}
