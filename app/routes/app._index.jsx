// @ts-nocheck
import { json } from "@remix-run/node";
import { Link, useLoaderData, useNavigate } from "@remix-run/react";
import { Page, Layout, Card, IndexTable, Button, EmptyState } from "@shopify/polaris";
import prisma from "~/utils/db.server";

export const loader = async () => {
  const qrCodes = await prisma.qRCode.findMany({ orderBy: { createdAt: "desc" } });
  return json({ qrCodes });
};

export default function QRCodeList() {
  const { qrCodes } = useLoaderData();
  const navigate = useNavigate();

  return (
    <Page
      title="Location Data"
      primaryAction={{
        content: "Create New Location",
        onAction: () => navigate("/app/qrcodes/new"),
      }}
    >
      <Layout>
        <Layout.Section>
          <Card>
            {qrCodes.length === 0 ? (
              <EmptyState heading="No Items Found">
                <p>Click &quot;Create New Location&quot; to add your first.</p>
              </EmptyState>
            ) : (
              <IndexTable
                resourceName={{ singular: "QR Code", plural: "QR Codes" }}
                itemCount={qrCodes.length}
                headings={[
                  { title: "Location" },
                  { title: "Hashtag" },
                  { title: "Shipping" },
                  { title: "Created At" },
                ]}
                selectable={false}
              >
                {qrCodes.map((q, index) => (
                  <IndexTable.Row key={q.id} id={q.id} position={index}>
                    <IndexTable.Cell>
                      <Link to={`/app/qrcodes/${q.id}`}>{q.location}</Link>
                    </IndexTable.Cell>
                    <IndexTable.Cell>
                      <Link to={`/app/qrcodes/${q.id}`}>{q.productHandle}</Link>
                    </IndexTable.Cell>
                    <IndexTable.Cell>{q.hasShippingHashtag ? "Yes" : "No"}</IndexTable.Cell>
                    <IndexTable.Cell>{new Date(q.createdAt).toLocaleDateString()}</IndexTable.Cell>
                  </IndexTable.Row>
                ))}
              </IndexTable>
            )}
          </Card>
        </Layout.Section>
      </Layout>
    </Page>
  );
}
