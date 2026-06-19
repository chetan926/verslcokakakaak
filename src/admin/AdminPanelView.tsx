import React, { useState, useEffect } from "react";
import {
	ArrowLeft,
	Shield,
	Search,
	Power,
	Trash2,
	History,
	Clock,
	HelpCircle,
	AlertTriangle,
	ShieldAlert,
	RotateCw,
	LogOut,
	Users,
	Database,
} from "lucide-react";
import { DemoDocsView } from "./DemoDocsView";
import { Button } from "../app/components/ui/button";
import { Input } from "../app/components/ui/input";
import { toast } from "sonner";
import { motion, AnimatePresence } from "motion/react";
import {
	Dialog,
	DialogContent,
	DialogHeader,
	DialogTitle,
	DialogDescription,
	DialogFooter,
} from "../app/components/ui/dialog";

interface AdminPanelViewProps {
	user: any;
	handleBack: () => void;
	parseUserAgent: (ua?: string) => string;
}

export function AdminPanelView({ user, handleBack, parseUserAgent }: AdminPanelViewProps) {
	const [activeTab, setActiveTab] = useState<"users" | "docs">("users");
	const [users, setUsers] = useState<any[]>([]);
	const [loading, setLoading] = useState(true);
	const [searchQuery, setSearchQuery] = useState("");
	const [statusFilter, setStatusFilter] = useState("all");

	// State for Logs Modal
	const [selectedUserForLogs, setSelectedUserForLogs] = useState<any | null>(null);
	const [logs, setLogs] = useState<any[]>([]);
	const [loadingLogs, setLoadingLogs] = useState(false);

	// State for Temp Suspend Modal
	const [selectedUserForTempSuspend, setSelectedUserForTempSuspend] = useState<any | null>(null);
	const [tempHours, setTempHours] = useState<number>(24);
	const [isSubmittingTemp, setIsSubmittingTemp] = useState(false);

	// State for Delete User Modal
	const [selectedUserForDelete, setSelectedUserForDelete] = useState<any | null>(null);
	const [isSubmittingDelete, setIsSubmittingDelete] = useState(false);

	const fetchUsers = async () => {
		setLoading(true);
		try {
			const res = await fetch("/api/admin/users");
			if (!res.ok) {
				const err = await res.json().catch(() => ({}));
				throw new Error(err.message || "Failed to fetch users");
			}
			const data = await res.json();
			setUsers(data.data || []);
		} catch (err: any) {
			toast.error(err.message || "Could not retrieve user details.");
		} finally {
			setLoading(false);
		}
	};

	useEffect(() => {
		fetchUsers();
	}, []);

	const handleSuspend = async (targetUser: any) => {
		if (targetUser.role === "admin") {
			toast.error("You cannot suspend other administrators.");
			return;
		}
		try {
			const res = await fetch(`/api/admin/users/${targetUser.id}/suspend`, {
				method: "POST",
			});
			if (!res.ok) {
				const err = await res.json().catch(() => ({}));
				throw new Error(err.message || "Failed to suspend user");
			}
			toast.success(`User ${targetUser.email} has been suspended.`);
			fetchUsers();
		} catch (err: any) {
			toast.error(err.message || "Suspension failed.");
		}
	};

	const handleUnsuspend = async (targetUser: any) => {
		try {
			const res = await fetch(`/api/admin/users/${targetUser.id}/unsuspend`, {
				method: "POST",
			});
			if (!res.ok) {
				const err = await res.json().catch(() => ({}));
				throw new Error(err.message || "Failed to unsuspend user");
			}
			toast.success(`User ${targetUser.email} status restored to active.`);
			fetchUsers();
		} catch (err: any) {
			toast.error(err.message || "Reactivation failed.");
		}
	};

	const handleRoleChange = async (targetUserId: string, newRole: string) => {
		try {
			const res = await fetch(`/api/admin/users/${targetUserId}/role`, {
				method: "POST",
				headers: { "Content-Type": "application/json" },
				body: JSON.stringify({ role: newRole }),
			});
			if (!res.ok) {
				const err = await res.json().catch(() => ({}));
				throw new Error(err.message || "Failed to update role");
			}
			toast.success(`User role updated to ${newRole}.`);
			fetchUsers();
		} catch (err: any) {
			toast.error(err.message || "Role update failed.");
		}
	};

	const submitTempSuspend = async () => {
		if (!selectedUserForTempSuspend) return;
		if (selectedUserForTempSuspend.role === "admin") {
			toast.error("You cannot suspend other administrators.");
			setSelectedUserForTempSuspend(null);
			return;
		}
		setIsSubmittingTemp(true);
		try {
			const res = await fetch(`/api/admin/users/${selectedUserForTempSuspend.id}/temp-suspend`, {
				method: "POST",
				headers: { "Content-Type": "application/json" },
				body: JSON.stringify({ durationHours: Number(tempHours) }),
			});
			if (!res.ok) {
				const err = await res.json().catch(() => ({}));
				throw new Error(err.message || "Failed to temporarily suspend user");
			}
			toast.success(`User temporarily suspended for ${tempHours} hours.`);
			setSelectedUserForTempSuspend(null);
			fetchUsers();
		} catch (err: any) {
			toast.error(err.message || "Temporary suspension failed.");
		} finally {
			setIsSubmittingTemp(false);
		}
	};

	const submitDeleteUser = async () => {
		if (!selectedUserForDelete) return;
		if (selectedUserForDelete.role === "admin") {
			toast.error("You cannot delete other administrators.");
			setSelectedUserForDelete(null);
			return;
		}
		setIsSubmittingDelete(true);
		try {
			const res = await fetch(`/api/admin/users/${selectedUserForDelete.id}`, {
				method: "DELETE",
			});
			if (!res.ok) {
				const err = await res.json().catch(() => ({}));
				throw new Error(err.message || "Failed to delete user");
			}
			toast.success(`User ${selectedUserForDelete.email} has been deleted.`);
			setSelectedUserForDelete(null);
			fetchUsers();
		} catch (err: any) {
			toast.error(err.message || "Deletion failed.");
		} finally {
			setIsSubmittingDelete(false);
		}
	};

	const openLogsModal = async (targetUser: any) => {
		setSelectedUserForLogs(targetUser);
		setLogs([]);
		setLoadingLogs(true);
		try {
			const res = await fetch(`/api/admin/users/${targetUser.id}/logs`);
			if (!res.ok) {
				const err = await res.json().catch(() => ({}));
				throw new Error(err.message || "Failed to fetch logs");
			}
			const data = await res.json();
			setLogs(data.data || []);
		} catch (err: any) {
			toast.error(err.message || "Could not retrieve user audit logs.");
		} finally {
			setLoadingLogs(false);
		}
	};

	const getLoginType = (u: any) => {
		if (u.accounts && u.accounts.length > 0) {
			const providers = u.accounts.map((a: any) => {
				if (a.providerId === "credential") return "Email/Password";
				return a.providerId.charAt(0).toUpperCase() + a.providerId.slice(1);
			});
			return providers.join(", ");
		}
		return "Email/Password";
	};

	const filteredUsers = users.filter((u) => {
		const matchesSearch =
			(u.name || "").toLowerCase().includes(searchQuery.toLowerCase()) ||
			(u.email || "").toLowerCase().includes(searchQuery.toLowerCase());
	const matchesStatus = statusFilter === "all" || u.status === statusFilter;
		return matchesSearch && matchesStatus;
	});

	return (
		<div className="flex flex-col md:flex-row min-h-screen w-full text-[#1a1917] bg-[#faf9f6]">
			{/* Sidebar */}
			<div className="w-full md:w-64 bg-[#fbfaf8] border-b md:border-b-0 md:border-r border-[#ebdcc9]/60 flex flex-col justify-between shrink-0 p-5">
				<div className="flex flex-col gap-6">
					{/* Sidebar Title */}
					<div className="flex items-center gap-2.5 pb-2 border-b border-[#ebdcc9]/40">
						<Shield className="size-6 text-black fill-black/10" />
						<div className="flex flex-col">
							<span className="font-bold text-sm leading-tight text-[#1a1917]">IntegrityOS Admin</span>
							<span className="text-[10px] text-[#8e8a80]">Control Console</span>
						</div>
					</div>

					{/* Navigation Links */}
					<nav className="flex flex-col gap-1.5">
						<button
							onClick={() => setActiveTab("users")}
							className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-xs font-bold transition-all duration-200 cursor-pointer border-none outline-none ${
								activeTab === "users"
									? "bg-[#1f1e1a] text-white"
									: "text-[#6b6861] hover:text-[#1a1917] hover:bg-[#ebdcc9]/20"
							}`}
						>
							<Users className="size-4" />
							Users Directory
						</button>
						<button
							onClick={() => setActiveTab("docs")}
							className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-xs font-bold transition-all duration-200 cursor-pointer border-none outline-none ${
								activeTab === "docs"
									? "bg-[#1f1e1a] text-white"
									: "text-[#6b6861] hover:text-[#1a1917] hover:bg-[#ebdcc9]/20"
							}`}
						>
							<Database className="size-4" />
							Demo Flows & DB Schema
						</button>
					</nav>
				</div>

				{/* Sidebar Footer (Admin Profile & Logout) */}
				<div className="flex flex-col gap-3 pt-4 border-t border-[#ebdcc9]/40 mt-6 md:mt-0">
					<div className="flex items-center gap-3">
						<div className="size-8 rounded-full bg-[#ebdcc9] flex items-center justify-center font-bold text-xs text-[#1a1917]">
							A
						</div>
						<div className="flex flex-col min-w-0">
							<span className="text-xs font-bold text-[#1a1917] truncate">Administrator</span>
							<span className="text-[10px] text-[#8e8a80] truncate">{user?.email}</span>
						</div>
					</div>
					<Button
						onClick={handleBack}
						variant="ghost"
						className="w-full h-9 px-3 text-xs gap-1.5 border border-rose-500/20 hover:bg-rose-500/10 text-rose-600 rounded-xl font-semibold transition-all duration-300 cursor-pointer justify-center"
					>
						<LogOut className="size-3.5" />
						Logout
					</Button>
				</div>
			</div>

			{/* Main Workspace Area */}
			<div className="flex-1 p-6 md:p-10 overflow-y-auto max-w-full">
				<AnimatePresence mode="wait">
					{activeTab === "users" ? (
						<motion.div
							key="users-tab"
							initial={{ opacity: 0, y: 10 }}
							animate={{ opacity: 1, y: 0 }}
							exit={{ opacity: 0, y: -10 }}
							transition={{ duration: 0.2 }}
							className="flex flex-col gap-6 w-full"
						>
							{/* Users Directory Header */}
							<div className="flex items-center justify-between pb-4 border-b border-[#ebdcc9]/40">
								<div>
									<h2 className="text-xl font-bold tracking-tight">Users Directory</h2>
									<p className="text-xs text-[#6b6861]">Manage user access, review statuses, and inspect activity logs</p>
								</div>
								<Button
									onClick={fetchUsers}
									variant="outline"
									className="h-9 px-3 text-xs gap-1.5 border-[#ebdcc9] rounded-xl font-semibold hover:bg-[#faf9f5] cursor-pointer"
								>
									<RotateCw className={`size-3.5 ${loading ? "animate-spin" : ""}`} />
									Refresh List
								</Button>
							</div>

							{/* Stats Dashboard Grid */}
							<div className="grid grid-cols-2 md:grid-cols-4 gap-3 sm:gap-4">
								{/* Stat Card: Total Users */}
								<motion.div
									whileHover={{ y: -2 }}
									className="p-4 rounded-2xl border border-[#ebdcc9]/60 bg-white/40 shadow-sm flex flex-col gap-1.5"
								>
									<span className="text-[10px] uppercase font-bold tracking-wider text-[#8e8a80]">Total Registered</span>
									<div className="flex items-baseline gap-2">
										<span className="text-2xl font-bold tracking-tight text-[#1a1917]">{users.length}</span>
										<span className="text-[10px] font-medium text-emerald-600 bg-emerald-50 px-1.5 py-0.5 rounded">Users</span>
									</div>
								</motion.div>

								{/* Stat Card: Active Users */}
								<motion.div
									whileHover={{ y: -2 }}
									className="p-4 rounded-2xl border border-[#ebdcc9]/60 bg-white/40 shadow-sm flex flex-col gap-1.5"
								>
									<span className="text-[10px] uppercase font-bold tracking-wider text-[#8e8a80]">Active Users</span>
									<div className="flex items-baseline gap-2">
										<span className="text-2xl font-bold tracking-tight text-[#1a1917]">
											{users.filter((u) => u.status === "active").length}
										</span>
										<span className="text-[10px] font-medium text-emerald-600 bg-emerald-50 px-1.5 py-0.5 rounded">Active</span>
									</div>
								</motion.div>

								{/* Stat Card: Google Accounts */}
								<motion.div
									whileHover={{ y: -2 }}
									className="p-4 rounded-2xl border border-[#ebdcc9]/60 bg-white/40 shadow-sm flex flex-col gap-1.5"
								>
									<span className="text-[10px] uppercase font-bold tracking-wider text-[#8e8a80]">Google Login</span>
									<div className="flex items-baseline gap-2">
										<span className="text-2xl font-bold tracking-tight text-[#1a1917]">
											{users.filter((u) => getLoginType(u).toLowerCase().includes("google")).length}
										</span>
										<span className="text-[10px] font-medium text-sky-600 bg-sky-50 px-1.5 py-0.5 rounded">Social</span>
									</div>
								</motion.div>

								{/* Stat Card: Suspended Users */}
								<motion.div
									whileHover={{ y: -2 }}
									className="p-4 rounded-2xl border border-[#ebdcc9]/60 bg-white/40 shadow-sm flex flex-col gap-1.5"
								>
									<span className="text-[10px] uppercase font-bold tracking-wider text-[#8e8a80]">Suspended</span>
									<div className="flex items-baseline gap-2">
										<span className="text-2xl font-bold tracking-tight text-[#1a1917]">
											{users.filter((u) => u.status === "suspended" || u.status === "temporarily_suspended").length}
										</span>
										<span className="text-[10px] font-medium text-rose-600 bg-rose-50 px-1.5 py-0.5 rounded">Restricted</span>
									</div>
								</motion.div>
							</div>

							{/* Filter & Search Bar */}
							<div className="flex flex-col sm:flex-row gap-3">
								<div className="relative flex-1">
									<Search className="absolute left-3.5 top-1/2 -translate-y-1/2 size-4 text-[#8e8a80]" />
									<Input
										type="text"
										placeholder="Search by name or email..."
										value={searchQuery}
										onChange={(e) => setSearchQuery(e.target.value)}
										className="pl-10 h-10 border-[#ebdcc9]/80 rounded-xl focus-visible:ring-[#ebdcc9] placeholder:text-[#8e8a80]/80 text-sm"
									/>
								</div>
								<select
									value={statusFilter}
									onChange={(e) => setStatusFilter(e.target.value)}
									className="h-10 px-3 border border-[#ebdcc9]/80 rounded-xl text-sm font-medium focus:outline-none focus:ring-1 focus:ring-[#ebdcc9] bg-white cursor-pointer"
								>
									<option value="all">All Statuses</option>
									<option value="active">Active</option>
									<option value="suspended">Suspended</option>
									<option value="temporarily_suspended">Temp Suspended</option>
								</select>
							</div>

							{/* Main User List Table */}
							<div className="border border-[#ebdcc9]/50 rounded-2xl overflow-hidden bg-white/50 backdrop-blur-[4px] shadow-sm w-full">
								<div className="overflow-x-auto w-full">
									<table className="w-full min-w-[650px] text-left border-collapse text-xs">
										<thead>
											<tr className="bg-[#fcfaf7] border-b border-[#ebdcc9]/40 text-[#6b6861] font-semibold uppercase tracking-wider">
												<th className="p-4">User Details</th>
												<th className="p-4">Register Type</th>
												<th className="p-4">Role</th>
												<th className="p-4">Status</th>
												<th className="p-4">Registered Date</th>
												<th className="p-4 text-right">Actions</th>
											</tr>
										</thead>
										<tbody>
											{loading ? (
												<tr>
													<td colSpan={6} className="p-8 text-center text-[#8e8a80]">
														<div className="flex items-center justify-center gap-2">
															<div className="size-4 border-2 border-black border-t-transparent rounded-full animate-spin" />
															Loading users...
														</div>
													</td>
												</tr>
											) : filteredUsers.length === 0 ? (
												<tr>
													<td colSpan={6} className="p-8 text-center text-[#8e8a80]">
														No users found matching your filters.
													</td>
												</tr>
											) : (
												filteredUsers.map((u) => {
													const isCurrentUser = u.id === user.id;
													return (
														<tr
															key={u.id}
															className="border-b border-[#ebdcc9]/30 hover:bg-[#fdfcfb] transition-colors"
														>
															{/* User Details */}
															<td className="p-4">
																<div className="flex items-center gap-3 min-w-0">
																	<div className="w-8 h-8 rounded-full bg-[#f0ece4] border border-[#d3c2a6]/30 flex items-center justify-center font-bold text-sm text-[#1a1917] shrink-0">
																		{(u.name || u.email).charAt(0).toUpperCase()}
																	</div>
																	<div className="flex flex-col min-w-0">
																		<div className="font-bold text-[#1a1917] flex items-center gap-1.5 truncate max-w-[140px] sm:max-w-none">
																			{u.name || "No name set"}
																			{isCurrentUser && (
																				<span className="px-1.5 py-0.5 text-[9px] font-bold bg-[#ebdcc9] text-black rounded-md uppercase shrink-0">
																					You
																				</span>
																			)}
																		</div>
																		<div className="text-gray-500 font-mono text-[10px] truncate max-w-[140px] sm:max-w-none" title={u.email}>
																			{u.email}
																		</div>
																	</div>
																</div>
															</td>

															{/* Register Type */}
															<td className="p-4 font-medium text-[#403e3a]">
																{getLoginType(u)}
															</td>

															{/* Role */}
															<td className="p-4">
																{isCurrentUser || u.email === "neelampallicharanbalaji14@gmail.com" ? (
																	<span className="inline-flex items-center px-2 py-0.5 rounded text-[10px] font-bold bg-[#ebdcc9]/40 text-[#1a1917] border border-[#ebdcc9]/80 uppercase">
																		{u.role || "user"}
																	</span>
																) : (
																	<select
																		value={u.role || "user"}
																		onChange={(e) => handleRoleChange(u.id, e.target.value)}
																		className="h-8 px-2 border border-[#ebdcc9]/60 rounded-lg text-xs font-semibold focus:outline-none focus:ring-1 focus:ring-[#ebdcc9] bg-white cursor-pointer"
																	>
																		<option value="user">User</option>
																		<option value="admin">Admin</option>
																	</select>
																)}
															</td>

															{/* Status badge */}
															<td className="p-4">
																{u.status === "active" && (
																	<span className="inline-flex items-center gap-1 px-2.5 py-1 text-[10px] font-bold bg-emerald-50 text-emerald-700 border border-emerald-100 rounded-full">
																		Active
																	</span>
																)}
																{u.status === "suspended" && (
																	<span className="inline-flex items-center gap-1 px-2.5 py-1 text-[10px] font-bold bg-rose-50 text-rose-700 border border-rose-100 rounded-full">
																		Suspended
																	</span>
																)}
																{u.status === "temporarily_suspended" && (
																	<div className="flex flex-col gap-0.5">
																		<span className="inline-flex items-center gap-1 px-2.5 py-1 text-[10px] font-bold bg-amber-50 text-amber-700 border border-amber-100 rounded-full w-fit">
																			Temp Suspended
																		</span>
																		{u.suspendedUntil && (
																			<span className="text-[9px] text-[#8e8a80] font-mono">
																				Until {new Date(u.suspendedUntil).toLocaleString()}
																			</span>
																		)}
																	</div>
																)}
															</td>

															{/* Registered date */}
															<td className="p-4 text-gray-500 font-mono">
																{new Date(u.createdAt).toLocaleDateString()}
															</td>

															{/* Action buttons */}
															<td className="p-4 text-right">
																<div className="flex items-center justify-end gap-1.5">
																	{/* Audit logs */}
																	<Button
																		variant="ghost"
																		onClick={() => openLogsModal(u)}
																		className="size-8 p-0 rounded-lg hover:bg-neutral-100"
																		title="View Audit Logs"
																	>
																		<History className="size-4 text-[#6b6861]" />
																	</Button>

																	{/* Disable actions for current user & other admins */}
																	{!isCurrentUser && u.role !== "admin" && (
																		<>
																			{/* Toggle Suspend/Reactivate */}
																			{u.status === "active" ? (
																				<>
																					<Button
																						variant="ghost"
																						onClick={() => setSelectedUserForTempSuspend(u)}
																						className="size-8 p-0 rounded-lg hover:bg-amber-50 text-amber-600"
																						title="Temporarily Suspend"
																					>
																						<Clock className="size-4" />
																					</Button>
																					<Button
																						variant="ghost"
																						onClick={() => handleSuspend(u)}
																						className="size-8 p-0 rounded-lg hover:bg-rose-50 text-rose-600"
																						title="Permanently Suspend"
																					>
																						<Power className="size-4" />
																					</Button>
																				</>
																			) : (
																				<Button
																					variant="ghost"
																					onClick={() => handleUnsuspend(u)}
																					className="size-8 p-0 rounded-lg hover:bg-emerald-50 text-emerald-600"
																					title="Reactivate Account"
																				>
																					<Power className="size-4" />
																				</Button>
																			)}

																			{/* Delete */}
																			<Button
																				variant="ghost"
																				onClick={() => setSelectedUserForDelete(u)}
																				className="size-8 p-0 rounded-lg hover:bg-rose-50 text-rose-600"
																				title="Delete User"
																			>
																				<Trash2 className="size-4" />
																			</Button>
																		</>
																	)}
																</div>
															</td>
														</tr>
													);
												})
											)}
										</tbody>
									</table>
								</div>
							</div>
						</motion.div>
					) : (
						<motion.div
							key="docs-tab"
							initial={{ opacity: 0, y: 10 }}
							animate={{ opacity: 1, y: 0 }}
							exit={{ opacity: 0, y: -10 }}
							transition={{ duration: 0.2 }}
							className="w-full"
						>
							<DemoDocsView />
						</motion.div>
					)}
				</AnimatePresence>
			</div>

			{/* Dialogs sit outside the main workspace flex flow */}
			<Dialog
				open={!!selectedUserForLogs}
				onOpenChange={(open) => !open && setSelectedUserForLogs(null)}
			>
				<DialogContent className="max-w-[700px] w-[90vw] rounded-[24px] border-2 border-[#d3c2a6]/40 bg-white p-6 shadow-2xl backdrop-blur-xl outline-none">
					<DialogHeader>
						<DialogTitle className="text-xl font-bold tracking-tight flex items-center gap-2">
							<History className="size-5 text-black" />
							Activity Logs: {selectedUserForLogs?.email}
						</DialogTitle>
						<DialogDescription className="text-xs text-[#6b6861]">
							Full login and registration event history for this user
						</DialogDescription>
					</DialogHeader>

					<div className="border border-[#ebdcc9]/50 rounded-xl overflow-auto bg-[#fafafa] my-4 max-h-[300px] w-full">
						<table className="w-full min-w-[550px] text-left text-xs border-collapse">
							<thead>
								<tr className="bg-[#f5f2eb] border-b border-[#ebdcc9]/30 text-[#6b6861] font-semibold uppercase tracking-wider">
									<th className="p-3">Event / Action</th>
									<th className="p-3">IP Address</th>
									<th className="p-3">Device / User Agent</th>
									<th className="p-3">Timestamp</th>
								</tr>
							</thead>
							<tbody>
								{loadingLogs ? (
									<tr>
										<td colSpan={4} className="p-6 text-center text-[#8e8a80]">
											<div className="flex items-center justify-center gap-2">
												<div className="size-3.5 border-2 border-black border-t-transparent rounded-full animate-spin" />
												Loading logs...
											</div>
										</td>
									</tr>
								) : logs.length === 0 ? (
									<tr>
										<td colSpan={4} className="p-6 text-center text-[#8e8a80]">
											No event history records exist for this user.
										</td>
									</tr>
								) : (
									logs.map((log) => (
										<tr
											key={log.id}
											className="border-b border-[#ebdcc9]/20 hover:bg-[#faf9f6]"
										>
											<td className="p-3 font-semibold text-[#1a1917]">
												{log.action}
											</td>
											<td className="p-3 text-gray-500 font-mono text-[10px]">
												{log.ipAddress || "Unknown"}
											</td>
											<td className="p-3 text-gray-500">
												{parseUserAgent(log.userAgent)}
											</td>
											<td className="p-3 text-gray-400 font-mono text-[10px]">
												{new Date(log.createdAt).toLocaleString()}
											</td>
										</tr>
									))
								)}
							</tbody>
						</table>
					</div>

					<DialogFooter>
						<Button
							onClick={() => setSelectedUserForLogs(null)}
							className="rounded-xl bg-black text-white hover:bg-black/90 font-bold"
						>
							Close Audits
						</Button>
					</DialogFooter>
				</DialogContent>
			</Dialog>

			{/* Dialog: Temporary Suspension */}
			<Dialog
				open={!!selectedUserForTempSuspend}
				onOpenChange={(open) => !open && setSelectedUserForTempSuspend(null)}
			>
				<DialogContent className="w-[95vw] sm:max-w-[420px] rounded-[24px] border-2 border-[#d3c2a6]/40 bg-white p-6 shadow-2xl backdrop-blur-xl outline-none">
					<DialogHeader className="flex flex-col items-center gap-2 text-center">
						<div className="size-12 rounded-full bg-amber-50 border border-amber-100 flex items-center justify-center">
							<Clock className="size-6 text-amber-600" />
						</div>
						<DialogTitle className="text-lg font-bold tracking-tight text-[#1a1917]">
							Temporary Suspension
						</DialogTitle>
						<DialogDescription className="text-xs text-[#6b6861] leading-relaxed">
							Choose the number of hours to lock the account of{" "}
							<span className="font-bold text-black">
								{selectedUserForTempSuspend?.email}
							</span>
							.
						</DialogDescription>
					</DialogHeader>

					<div className="flex flex-col gap-2 my-4">
						<label className="text-xs font-semibold text-[#1a1917]">Duration (Hours):</label>
						<Input
							type="number"
							min={1}
							max={8760}
							value={tempHours}
							onChange={(e) => setTempHours(Math.max(1, parseInt(e.target.value) || 1))}
							className="border-[#ebdcc9] rounded-xl focus-visible:ring-[#ebdcc9] text-sm"
						/>
						<p className="text-[10px] text-gray-400">
							The account will automatically restore status after duration elapses.
						</p>
					</div>

					<DialogFooter className="flex gap-2">
						<Button
							variant="outline"
							onClick={() => setSelectedUserForTempSuspend(null)}
							className="border-[#ebdcc9] rounded-xl font-semibold hover:bg-gray-50 flex-1"
						>
							Cancel
						</Button>
						<Button
							onClick={submitTempSuspend}
							disabled={isSubmittingTemp}
							className="bg-amber-600 text-white hover:bg-amber-700 rounded-xl font-bold flex-1"
						>
							{isSubmittingTemp ? "Suspending..." : "Confirm Suspend"}
						</Button>
					</DialogFooter>
				</DialogContent>
			</Dialog>

			{/* Dialog: Confirm Deletion */}
			<Dialog
				open={!!selectedUserForDelete}
				onOpenChange={(open) => !open && setSelectedUserForDelete(null)}
			>
				<DialogContent className="w-[95vw] sm:max-w-[420px] rounded-[24px] border-2 border-rose-200 bg-white p-6 shadow-2xl backdrop-blur-xl outline-none">
					<DialogHeader className="flex flex-col items-center gap-2 text-center">
						<div className="size-12 rounded-full bg-rose-50 border border-rose-100 flex items-center justify-center animate-bounce">
							<ShieldAlert className="size-6 text-rose-600" />
						</div>
						<DialogTitle className="text-lg font-bold tracking-tight text-[#1a1917]">
							Permanently Delete User
						</DialogTitle>
						<DialogDescription className="text-xs text-[#6b6861] leading-relaxed">
							Are you absolutely sure you want to delete{" "}
							<span className="font-bold text-black">{selectedUserForDelete?.email}</span>?
							This action is irreversible and deletes all associated profile data.
						</DialogDescription>
					</DialogHeader>

					<DialogFooter className="flex gap-2 mt-4">
						<Button
							variant="outline"
							onClick={() => setSelectedUserForDelete(null)}
							className="border-[#ebdcc9] rounded-xl font-semibold hover:bg-gray-50 flex-1"
						>
							Cancel
						</Button>
						<Button
							onClick={submitDeleteUser}
							disabled={isSubmittingDelete}
							className="bg-rose-600 text-white hover:bg-rose-700 rounded-xl font-bold flex-1"
						>
							{isSubmittingDelete ? "Deleting..." : "Permanently Delete"}
						</Button>
					</DialogFooter>
				</DialogContent>
			</Dialog>
		</div>
	);
}
