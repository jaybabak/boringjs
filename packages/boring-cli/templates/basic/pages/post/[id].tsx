import React from "react";

export async function getServerSideProps(ctx: { params: { id: string } }) {
  return { props: { id: ctx.params.id } };
}

export default function Post({ id }: { id: string }) {
  return (
    <main>
      <h1>Post {id}</h1>
      <p>This is a dynamic route example.</p>
    </main>
  );
}
