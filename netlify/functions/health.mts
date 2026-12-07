export default async () => {
  return Response.json({
    status: "ok",
    app: "TextTrio API",
    version: "1.0.0",
    compute: "netlify-functions",
  });
};

export const config = {
  path: "/api/health",
  method: ["GET"],
};
