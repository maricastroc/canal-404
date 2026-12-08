import { buildArlindo } from "./arlindo";
import { buildAntena } from "./antena";
import { buildArraia } from "./arraia";
import { buildChristmas } from "./christmas";
import { buildFeira } from "./feira";
import type { Course, CourseId } from "./course";

export function buildCourse(id: CourseId): Course {
  return id === "feira" ? buildFeira() : id === "antena" ? buildAntena() : id === "arraia" ? buildArraia() : id === "christmas" ? buildChristmas() : buildArlindo();
}
