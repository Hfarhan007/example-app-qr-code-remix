// @ts-nocheck
import {
  useActionData,
  useLoaderData,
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

// Loader to fetch the QR Code
export async function loader({ params }) {
  const qrCode = await prisma.qRCode.findUnique({
    where: { id: params.id },
  });

  if (!qrCode) {
    throw new Response("Not Found", { status: 404 });
  }

  return json({ qrCode });
}

// Action for saving or deleting
export async function action({ request, params }) {
  const form = await request.formData();
  const intent = form.get("_intent");

  if (intent === "delete") {
    await prisma.qRCode.delete({ where: { id: params.id } });
    return redirect("/app");
  }

  const location = form.get("location");
  const hashtag = form.get("hashtag");
  const shipping = form.get("shipping") === "on";

  const errors = {};
  if (!location) errors.location = "Location is required";
  if (!hashtag) errors.hashtag = "Hashtag is required";

  if (Object.keys(errors).length) {
    return json({ errors }, { status: 400 });
  }

  await prisma.qRCode.update({
    where: { id: params.id },
    data: {
      location,
      productHandle: hashtag,
      hasShippingHashtag: shipping,
    },
  });

  return redirect("/app");
}

// Component
export default function EditQRCode() {
  const { qrCode } = useLoaderData();
  const actionData = useActionData();
  const errors = actionData?.errors || {};
  const submit = useSubmit();
  const navigate = useNavigate();
  const nav = useNavigation();
  const isSubmitting = nav.state === "submitting";

  const [state, setState] = useState({
    location: qrCode.location || "",
    hashtag: qrCode.productHandle || "",
    shipping: qrCode.hasShippingHashtag || false,
  });

  function handleSave() {
    const fd = new FormData();
    fd.set("location", state.location);
    fd.set("hashtag", state.hashtag);
    if (state.shipping) fd.set("shipping", "on");
    submit(fd, { method: "post" });
  }

  function handleDelete() {
    const fd = new FormData();
    fd.set("_intent", "delete");
    submit(fd, { method: "post" });
  }

  return (
    <Page title="Edit QR Code">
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
                Save Changes
              </Button>
              <Button destructive onClick={handleDelete}>
                Delete
              </Button>
            </BlockStack>
          </Card>
        </Layout.Section>
      </Layout>
    </Page>
  );
}
