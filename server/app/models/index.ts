import { inMemoryRepositories } from "./inMemoryRepositories.ts";

// PostgreSQL support can be added later by implementing the same repository interfaces.
// For now, always use in-memory repositories.
export const repositories = inMemoryRepositories;
