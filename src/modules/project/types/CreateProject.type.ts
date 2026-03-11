import {IsString} from "class-validator"

export interface ICreateProject {
  userId: string;
  name: string;
  description: string;
}


