import assert from "node:assert/strict";
import { NXTL_ENDPOINTS } from "@nxtl/nxtl-types";

assert.deepEqual(NXTL_ENDPOINTS.crudEntryCategories, {
    method: "GET",
    path: "/crud/entryCategories",
    auth: "apiKey",
});
