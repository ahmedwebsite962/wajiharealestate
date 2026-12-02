import type { SchemaTypeDefinition } from "sanity";
import { areaType } from "./area";
import { developerType } from "./developer";
import { mediaLibraryType } from "./mediaFields";
import { projectType } from "./project";

export const schemaTypes: SchemaTypeDefinition[] = [
  projectType,
  developerType,
  areaType,
  mediaLibraryType,
];