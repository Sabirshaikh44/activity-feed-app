import React, { useState, useEffect } from "react";
import { fetchActivities, fetchFilters } from "../services/activityService";
import axios from "axios";

function ActivityFeed() {
	const [activities, setActivities] = useState([]);
	const [limit, setLimit] = useState(10);
	const [loading, setLoading] = useState(false);
	const [initialLoading, setInitialLoading] = useState(true);
	const [allCaughtUp, setAllCaughtUp] = useState(false);

	const [tenants, setTenants] = useState([]);
	const [types, setTypes] = useState([]);

	const [tenant, setTenant] = useState("");
	const [type, setType] = useState("");

	// ---------- Modal state ----------
	const [showModal, setShowModal] = useState(false);
	const [newActorName, setNewActorName] = useState("");
	const [newType, setNewType] = useState("");
	const [validationMsg, setValidationMsg] = useState("");
	const [toastMsg, setToastMsg] = useState("");

	// -------- LOAD FILTERS --------
	useEffect(() => {
		async function loadFiltersData() {
			try {
				const data = await fetchFilters();
				setTenants(data.tenants);
				setTypes(data.types);
				if (data.tenants.length > 0) setTenant(data.tenants[0]);
			} catch (error) {
				console.error("Failed to load filters", error);
			}
		}
		loadFiltersData();
	}, []);

	// -------- LOAD ACTIVITIES --------
	const loadActivities = async (newLimit) => {
		if (!tenant || allCaughtUp) return;
		setLoading(true);
		try {
			const data = await fetchActivities({
				tenantId: tenant,
				limit: newLimit,
				type,
			});
			setActivities(data.data || []);
			if (!data.data || data.data.length < newLimit) setAllCaughtUp(true);
		} catch (error) {
			console.error("Failed to fetch activities", error);
		} finally {
			setLoading(false);
			setInitialLoading(false);
		}
	};

	// -------- CREATE NEW ACTIVITY ----------
	const handleAddActivity = async () => {
		// VALIDATION
		if (!newActorName || !newType) {
			setValidationMsg("Both fields are required");
			return;
		}

		if (!/^[A-Z0-9_]+$/.test(newType)) {
			setValidationMsg(
				"Type must be uppercase with underscores (e.g., NEW_ACTIVITY)",
			);
			return;
		}

		try {
			const response = await axios.post(
				"http://localhost:3000/api/activities",
				{
					tenantId: tenant,
					actorName: newActorName,
					type: newType,
				},
			);

			// Prepend new activity
			setActivities((prev) => [response.data, ...prev]);

			// Add new type to dropdown if not already there
			setTypes((prev) => {
				if (!prev.includes(newType)) {
					return [...prev, newType];
				}
				return prev;
			});

			// Optionally select the new type automatically
			// setType(newType);

			// Close modal and clear form
			setShowModal(false);
			setNewActorName("");
			setNewType("");
			setValidationMsg("");

			// Show toast
			setToastMsg("Activity added successfully!");
			setTimeout(() => setToastMsg(""), 3000);
		} catch (error) {
			console.error("Failed to create activity", error);
			setValidationMsg("Error creating activity. Try again.");
		}
	};

	// -------- REAL-TIME POLLING --------
	useEffect(() => {
		if (!tenant) return;

		const interval = setInterval(async () => {
			try {
				const data = await fetchActivities({
					tenantId: tenant,
					limit: 5,
					type,
				});
				if (data.data && data.data.length > 0) {
					setActivities((prev) => {
						const existingIds = new Set(prev.map((a) => a._id));
						const newActivities = data.data.filter(
							(a) => !existingIds.has(a._id),
						);
						return [...newActivities, ...prev];
					});
				}
			} catch (err) {
				console.error("Real-time update failed", err);
			}
		}, 5000);
		return () => clearInterval(interval);
	}, [tenant, type]);

	// -------- LOAD ACTIVITIES ON LIMIT CHANGE --------
	useEffect(() => {
		if (!tenant) return;
		async function fetchInitialActivities() {
			await loadActivities(limit);
		}
		fetchInitialActivities();
	}, [limit, tenant, type]);

	// -------- RESET FEED ON FILTER CHANGE --------
	useEffect(() => {
		if (!tenant) return;

		// Reset feed
		setActivities([]);
		setLimit(10);
		setAllCaughtUp(false);

		// Fetch new data immediately
		async function fetchData() {
			await loadActivities(10);
		}

		fetchData();
	}, [tenant, type]);

	// -------- SCROLL HANDLER --------
	useEffect(() => {
		const handleScroll = () => {
			if (
				window.innerHeight + document.documentElement.scrollTop >=
				document.documentElement.offsetHeight - 50
			) {
				if (!loading && !allCaughtUp) setLimit((prev) => prev + 10);
			}
		};
		window.addEventListener("scroll", handleScroll);
		return () => window.removeEventListener("scroll", handleScroll);
	}, [loading, allCaughtUp]);

	// -------- INITIAL LOADING UI --------
	if (initialLoading) {
		return (
			<div
				style={{
					width: "30rem",
					margin: "auto",
					textAlign: "center",
					marginTop: "50px",
				}}
			>
				{/* -------- Show No Data Message -------- */}
				<h3>Loading Activity Feed...</h3>
				{activities.length === 0 && (
					<>
						<p style={{ color: "red", textAlign: "center", marginTop: "20px" }}>
							No activity found. Please run the seeder or restart the backend to
							seed initial data.
						</p>
						<p>NOTE : After seeding refresh UI</p>
					</>
				)}
			</div>
		);
	}

	return (
		<div style={{ width: "30rem", margin: "auto", position: "relative" }}>
			{/* TENANT DROPDOWN */}
			<select
				value={tenant}
				onChange={(e) => setTenant(e.target.value)}
				style={{ marginBottom: "10px", padding: "8px", width: "100%" }}
			>
				{tenants.map((t) => (
					<option key={t} value={t}>
						{t}
					</option>
				))}
			</select>

			{/* TYPE DROPDOWN */}
			<select
				value={type}
				onChange={(e) => setType(e.target.value)}
				style={{ marginBottom: "20px", padding: "8px", width: "100%" }}
			>
				<option value="">All Activities</option>
				{types.map((t) => (
					<option key={t} value={t}>
						{t}
					</option>
				))}
			</select>

			<h2 style={{ color: "GrayText" }}>Activity Feed</h2>

			{/* BUTTON TO OPEN MODAL */}
			<button
				onClick={() => setShowModal(true)}
				style={{
					padding: "8px",
					width: "100%",
					marginBottom: "20px",
					cursor: "pointer",
				}}
			>
				Create Activity
			</button>

			{/* MODAL */}
			{showModal && (
				<div
					style={{
						position: "fixed",
						top: 0,
						left: 0,
						width: "100%",
						height: "100%",
						backgroundColor: "rgba(0,0,0,0.5)",
						display: "flex",
						alignItems: "center",
						justifyContent: "center",
						zIndex: 1000,
					}}
				>
					<div
						style={{
							background: "#fff",
							padding: "20px",
							borderRadius: "8px",
							width: "300px",
							position: "relative",
						}}
					>
						<h3>Create Activity</h3>
						<input
							type="text"
							placeholder="Actor Name"
							value={newActorName}
							onChange={(e) => setNewActorName(e.target.value)}
							style={{ padding: "8px", width: "100%", marginBottom: "10px" }}
						/>
						<input
							type="text"
							placeholder="Activity Type (UPPER_CASE)"
							value={newType}
							onChange={(e) => setNewType(e.target.value)}
							style={{ padding: "8px", width: "100%", marginBottom: "10px" }}
						/>
						{validationMsg && <p style={{ color: "red" }}>{validationMsg}</p>}
						<button
							onClick={handleAddActivity}
							style={{
								padding: "8px",
								width: "100%",
								marginBottom: "10px",
								cursor: "pointer",
							}}
						>
							Add
						</button>
						<button
							onClick={() => {
								setShowModal(false);
								setValidationMsg("");
							}}
							style={{ padding: "8px", width: "100%", cursor: "pointer" }}
						>
							Cancel
						</button>
					</div>
				</div>
			)}

			{/* TOAST */}
			{toastMsg && (
				<div
					style={{
						position: "fixed",
						top: "20px",
						right: "20px",
						background: "green",
						color: "#fff",
						padding: "10px 20px",
						borderRadius: "5px",
						zIndex: 2000,
					}}
				>
					{toastMsg}
				</div>
			)}

			{/* ACTIVITY LIST */}
			{activities.map((activity, index) => (
				<div
					key={activity._id || index}
					style={{
						border: "1px solid #ddd",
						padding: "10px",
						marginBottom: "20px",
					}}
					className="feeds"
				>
					<strong>{activity.actorName}</strong>
					<p>{activity.type}</p>
					<small>{new Date(activity.createdAt).toLocaleString()}</small>
				</div>
			))}

			{loading && <p style={{ color: "red" }}>Loading...</p>}
			{allCaughtUp && (
				<p style={{ textAlign: "center", marginTop: "20px" }}>
					🎉 You're all caught up!
				</p>
			)}
		</div>
	);
}

export default ActivityFeed;
