"use client";

import { ProductForm } from "@/components/forms/product-form";
import { PageHeader } from "@/components/portal/ui";

export default function Page() {
  return (
    <div>
      <PageHeader back={{ href: "/portal/supplier/products", label: "My products" }} title="Register a product" />
      <ProductForm />
    </div>
  );
}
