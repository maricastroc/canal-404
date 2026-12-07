import { buildArlindo } from "./arlindo";
import { buildAntena } from "./antena";
import { buildArraia } from "./arraia";
import { buildFeira } from "./feira";
import type { Course, CourseId } from "./course";

export function buildCourse(id: CourseId): Course {
  return id === "feira" ? buildFeira() : id === "antena" ? buildAntena() : id === "arraia" ? buildArraia() : buildArlindo();
}
