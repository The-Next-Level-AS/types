import assert from "node:assert/strict";
import { NXTL_ENDPOINTS } from "@nxtl/nxtl-types";

assert.deepEqual(NXTL_ENDPOINTS.conversationFailure, {
    method: "POST",
    path: "/conversationFailure",
    auth: "apiKey",
});

assert.deepEqual(NXTL_ENDPOINTS.crudEntryCategories, {
    method: "GET",
    path: "/crud/entryCategories",
    auth: "apiKey",
});

assert.deepEqual(NXTL_ENDPOINTS.crudEpisodeEvals, {
    method: "GET",
    path: "/crud/episodeEvals",
    auth: "apiKey",
});

assert.deepEqual(NXTL_ENDPOINTS.crudEpisodeEvalsStart, {
    method: "POST",
    path: "/crud/episodeEvals",
    auth: "apiKey+episodeEvalKey",
});

assert.deepEqual(NXTL_ENDPOINTS.crudCredentials, {
    method: "POST",
    path: "/crud/credentials",
    auth: "sessionCookie",
});
