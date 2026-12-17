/** A chat participant as the calls and chat UI shows it. Not a database model. */
export interface User {
  uid: string;
  name: string;
  email: string;
  avatar?: string;
}
