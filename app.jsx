import React from "react";
import Submission from "./Submission";
import Approval from "./Approval";

export default function App(){
  return (
    <>
      <nav className="navbar navbar-expand-lg custom-navbar p-3">
        <div className="container">
          <a className="navbar-brand text-white" href="/">PSU Academic Tickets</a>
        </div>
      </nav>
      <div className="container">
        <div className="row">
          <div className="col-md-6"><Submission/></div>
          <div className="col-md-6"><Approval/></div>
        </div>
      </div>
    </>
  );
}