import {
  useActionData,
  useNavigate,
  useNavigation,
  useSubmit,
} from "@remix-run/react";
import { json, redirect } from "@remix-run/node";
import prisma from "~/utils/db.server";
import {
  Page,
  Layout,
  Card,
  TextField,
  Checkbox,
  Button,
  BlockStack,
  InlineError,
} from "@shopify/polaris";
import { useState } from "react";

// Server-side action
export const action = async ({ request }) => {
  const form = await request.formData();
  const location = form.get("location");
  const hashtag = form.get("hashtag");
  const shipping = form.get("shipping") === "true";

  const errors = {};
  if (!location) errors.location = "Location is required";
  if (!hashtag) errors.hashtag = "Hashtag is required";

  if (Object.keys(errors).length) {
    return json({ errors }, { status: 400 });
  }

await prisma.qRCode.upsert({
  where: { location }, // location must now be unique
  update: {
    productHandle: hashtag,
    hasShippingHashtag: shipping,
  },
  create: {
    location,
    productHandle: hashtag,
    hasShippingHashtag: shipping,
  },
});
  return redirect("/app");
};

// Client-side form component
export default function NewQRCode() {
  const actionData = useActionData();
  const errors = actionData?.errors || {};
  const submit = useSubmit();
  const nav = useNavigation();
  const navigate = useNavigate();
  const isSubmitting = nav.state === "submitting";

  const [state, setState] = useState({
    location: "",
    hashtag: "",
    shipping: false,
  });

  function handleSave() {
    const fd = new FormData();
    fd.set("location", state.location);
    fd.set("hashtag", state.hashtag);
    fd.set("shipping", state.shipping.toString());
    submit(fd, { method: "post" });
  }

  return (
    <Page title="Add or Update QR Code">
      <Layout>
        <Layout.Section>
          <Card>
            <BlockStack gap="400">
              <TextField
                label="Location"
                value={state.location}
                onChange={(v) => setState({ ...state, location: v })}
                error={errors.location}
              />
              <TextField
                label="Hashtag"
                value={state.hashtag}
                onChange={(v) => setState({ ...state, hashtag: v })}
                error={errors.hashtag}
              />
              <Checkbox
                label="Shipping"
                checked={state.shipping}
                onChange={(v) => setState({ ...state, shipping: v })}
              />
              {errors.shipping && (
                <InlineError message={errors.shipping} fieldID="shipping" />
              )}
              <Button primary loading={isSubmitting} onClick={handleSave}>
                Submit
              </Button>
              <Button onClick={() => navigate("/app")} plain>
                Cancel
              </Button>
            </BlockStack>
          </Card>
        </Layout.Section>
      </Layout>
    </Page>
  );
}
