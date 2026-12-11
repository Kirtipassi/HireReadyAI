"use client";
import React, { useEffect, useState } from "react";
import InterviewItemCard from "./InterviewItemCard"

const InterviewList = () => {
  const [InterviewList, setInterviewList] = useState([]);
  useEffect(() => {
    GetInterviewList();
  }, []);
  const GetInterviewList = async () => {
    const response = await fetch('/api/interviews');
    const data = await response.json();
    if (response.ok) setInterviewList(data.interviews);
  };
  return (
    <div>
      <h2 className="font-medium text-xl">Previous Mock Interview</h2>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5 my-3">
        {InterviewList&&InterviewList.map((interview,index)=>(
            <InterviewItemCard interview={interview} key={interview.mockId}/>
        ))}
      </div>
    </div>
  );
};

export default InterviewList;
