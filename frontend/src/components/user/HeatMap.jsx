import React, { useEffect, useState } from "react";
import HeatMap from "@uiw/react-heat-map";

// Function to generate random activity
const generateRandomActivity = (startDate, endDate) => {
    const data = [];
    let currentDate = new Date(startDate);
    const endDateObj = new Date(endDate);

    while (currentDate <= endDateObj) {
        const count = Math.floor(Math.random() * 50);
        data.push({ date: currentDate.toISOString().split("T")[0], count: count }); //YYYY-MM-DD format
        currentDate.setDate(currentDate.getDate() + 1);
    }

    return data;
};

const getPanelColors = (maxCount) => {
    const colors = {};
    for (let i = 0; i <= maxCount; i++) {
        const greenValue = Math.floor((i / maxCount) * 255);
        colors[i] = `rgb(0, ${greenValue}, 0)`;
    }
    return colors;
};

const HeatMapProfile = () => {
    const [activityData, setActivityData] = useState( [] );
    const [panelColors, setPanelColors] = useState( {} );

    useEffect(() => {
        const fetchData = async () => {
            const startDate = "2026-01-01";
            const endDate = "2026-01-31";
            const data = generateRandomActivity(startDate, endDate);
            setActivityData(data);

            const maxCount = Math.max(...data.map((d) => d.count));
            setPanelColors(getPanelColors(maxCount));
        };
        fetchData();
    }, []);

    return (
        <div>
            <h3>Recent Contributions</h3>
            <HeatMap
            className="HeatMapProfile"
            style={{maxWidth:'700px', height:'200px', color:"white" }}
            value={activityData}
            weekLabels={["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"]}
            startDate={new Date("2026-01-01")}
            rectSize={15}
            space={3}
            rectProps={{
                rx: 2.5,
            }}
            panelColors={panelColors}
            />
        </div>
    );
};



export default HeatMapProfile;