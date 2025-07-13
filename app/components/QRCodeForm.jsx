// app/components/QRCodeForm.jsx
import {
  Page, Layout, Card, TextField, Checkbox,
  InlineError, Button, BlockStack
} from '@shopify/polaris';
import { useActionData, useNavigation, useSubmit } from '@remix-run/react';
import { useState } from 'react';

export default function QRCodeForm() {
  const errors = useActionData()?.errors || {};
  const [formState, setFormState] = useState({
    location: '',
    hashtag: '',
    shipping: false,
  });

  const nav = useNavigation();
  const isSubmitting = nav.state === 'submitting';
  const submit = useSubmit();

  function handleSave() {
    const data = {
      location: formState.location,
      hashtag: formState.hashtag,
      shipping: formState.shipping ? 'true' : 'false',
    };
    submit(data, { method: 'post' });
  }

  return (
    <Page title="Add New Location">
      <Layout>
        <Layout.Section>
          <Card>
            <BlockStack gap="500">
              <TextField
                label="Location"
                value={formState.location}
                onChange={(value) => setFormState({ ...formState, location: value })}
                error={errors.location}
                autoComplete="off"
              />
              <TextField
                label="Hashtag"
                value={formState.hashtag}
                onChange={(value) => setFormState({ ...formState, hashtag: value })}
                error={errors.hashtag}
                autoComplete="off"
              />
              <Checkbox
                label="Shipping"
                checked={formState.shipping}
                onChange={(value) => setFormState({ ...formState, shipping: value })}
              />
              {errors.shipping && (
                <InlineError message={errors.shipping} fieldID="shipping" />
              )}
              <Button primary onClick={handleSave} loading={isSubmitting}>
                Submit
              </Button>
            </BlockStack>
          </Card>
        </Layout.Section>
      </Layout>
    </Page>
  );
}
