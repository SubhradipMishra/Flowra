import { useEffect, useState } from "react";
import "animate.css";
import {
  Button,
  Card,
  Empty,
  Form,
  Input,
  Modal,
  Popconfirm,
  Select,
  Tag,
  Switch,
} from "antd";
import { Delete, Plus, Moon, Sun, BookOpen } from "lucide-react";
import { usePlanner } from "./store/usePlanner";
import moment from "moment";
import { DragDropContext, Droppable, Draggable } from "@hello-pangea/dnd";

const desc = "";

const Flowra = () => {
  const [form] = Form.useForm();
  const [open, setOpen] = useState(false);
  const [docsOpen, setDocsOpen] = useState(false); // new docs modal state
  const [timer, setTimer] = useState(new Date().toLocaleTimeString());
  const [darkMode, setDarkMode] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");

  const { tasks, addTask, deleteTask, updateStatus, deleteAllTask, reorderTasks } =
    usePlanner();

  const [selectedDate, setSelectedDate] = useState(moment().format("YYYY-MM-DD"));

  const createTask = (value) => {
    value.status = "pending";
    value.id = Date.now();
    value.createdAt = new Date();
    addTask(value);
    handleClose();
  };

  const handleClose = () => {
    setOpen(false);
    form.resetFields();
  };

  useEffect(() => {
    const interval = setInterval(() => {
      setTimer(new Date().toLocaleTimeString());
    }, 1000);
    return () => clearInterval(interval);
  }, []);

  // Filter tasks
  const filteredTasks = tasks.filter(
    (item) =>
      moment(item.createdAt).format("YYYY-MM-DD") === selectedDate &&
      item.title.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const columns = {
    highest: filteredTasks.filter((t) => t.priority === "highest"),
    medium: filteredTasks.filter((t) => t.priority === "medium"),
    lowest: filteredTasks.filter((t) => t.priority === "lowest"),
  };

  // Drag handler
  const onDragEnd = (result) => {
    if (!result.destination) return;
    const { source, destination } = result;

    const sourceCol = [...columns[source.droppableId]];
    const destCol = [...columns[destination.droppableId]];
    const [moved] = sourceCol.splice(source.index, 1);

    if (source.droppableId === destination.droppableId) {
      sourceCol.splice(destination.index, 0, moved);
      const newTasks = tasks
        .filter((t) => t.priority !== source.droppableId)
        .concat(sourceCol);
      reorderTasks(newTasks);
    } else {
      moved.priority = destination.droppableId;
      destCol.splice(destination.index, 0, moved);
      const newTasks = tasks
        .filter(
          (t) =>
            t.priority !== source.droppableId && t.priority !== destination.droppableId
        )
        .concat(sourceCol)
        .concat(destCol);
      reorderTasks(newTasks);
    }
  };

  return (
    <div
      className={`transition-colors duration-500 relative overflow-hidden ${
        darkMode
          ? "bg-gradient-to-br from-gray-900 via-black to-gray-800 text-gray-100"
          : "bg-gradient-to-br from-gray-50 via-white to-gray-200 text-gray-900"
      } min-h-screen`}
    >
      {/* Background Bubbles */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute -top-20 -left-20 w-72 h-72 bg-orange-500/20 rounded-full blur-3xl animate-pulse"></div>
        <div className="absolute bottom-10 right-10 w-64 h-64 bg-blue-500/20 rounded-full blur-3xl animate-ping"></div>
        <div className="absolute top-40 right-20 w-60 h-60 bg-green-500/20 rounded-full blur-3xl animate-pulse"></div>
      </div>

      {/* NAVBAR */}
      <nav
        className={`backdrop-blur-2xl ${
          darkMode ? "bg-gray-800/60" : "bg-white/60"
        } border-b border-orange-300/40 fixed top-0 left-0 w-full h-[70px] flex justify-between items-center px-8 z-50 shadow-lg rounded-b-xl`}
      >
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-gradient-to-br from-orange-500 to-orange-600 rounded-xl flex items-center justify-center font-bold text-white shadow-[0_0_15px_rgba(251,146,60,0.6)]">
            FL
          </div>
          <h1 className="text-lg font-bold tracking-wide drop-shadow-sm">
            Flowra
          </h1>
        </div>

        <div className="flex gap-3 items-center">
          <h1 className="hidden lg:block text-sm font-medium">{timer}</h1>
          <input
            type="date"
            value={selectedDate}
            onChange={(e) => setSelectedDate(e.target.value)}
            className="px-3 py-1.5 border border-gray-300 rounded-md shadow-inner focus:outline-none focus:ring-2 focus:ring-orange-400 text-sm bg-white/30 backdrop-blur-xl"
          />
          <Input
            placeholder="Search tasks..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-40 md:w-60 text-sm rounded-md bg-white/40 backdrop-blur-md"
          />
          <Button
            onClick={() => setOpen(true)}
            type="primary"
            className="!bg-gradient-to-r from-orange-500 to-orange-600 hover:!from-orange-600 hover:!to-orange-700 shadow-lg rounded-xl !border-none"
          >
            <Plus size={14} /> Add
          </Button>
          <Popconfirm title="Delete all tasks?" onConfirm={() => deleteAllTask()}>
            <Button danger className="flex items-center gap-2 rounded-xl shadow-md">
              <Delete size={14} /> Clear
            </Button>
          </Popconfirm>
          {/* New Docs Button */}
          <Button
            onClick={() => setDocsOpen(true)}
            className="flex items-center gap-2 rounded-xl shadow-md !bg-gradient-to-r from-purple-500 to-indigo-600 text-white font-medium hover:!from-indigo-600 hover:!to-purple-700"
          >
            <BookOpen size={16} /> Docs
          </Button>
          <Switch
            checked={darkMode}
            onChange={setDarkMode}
            checkedChildren={<Moon size={14} />}
            unCheckedChildren={<Sun size={14} />}
          />
        </div>
      </nav>

      {/* COLUMNS */}
      <section className="fixed top-[70px] left-0 h-[calc(100%-130px)] w-full overflow-x-auto grid lg:grid-cols-3 gap-8 p-8">
        <DragDropContext onDragEnd={onDragEnd}>
          {["highest", "medium", "lowest"].map((col) => (
            <TaskColumn
              key={col}
              title={col}
              tasks={columns[col]}
              color={
                col === "highest" ? "orange" : col === "medium" ? "blue" : "green"
              }
              accent={
                col === "highest"
                  ? "#FB923C"
                  : col === "medium"
                  ? "#60A5FA"
                  : "#86EFAC"
              }
              emptyMsg={`No ${col} priority tasks yet`}
              onOpen={() => setOpen(true)}
              deleteTask={deleteTask}
              updateStatus={updateStatus}
              darkMode={darkMode}
            />
          ))}
        </DragDropContext>
      </section>

      {/* FOOTER */}
      <footer
        className={`backdrop-blur-2xl ${
          darkMode ? "bg-gray-800/60" : "bg-white/60"
        } border-t border-orange-200/40 h-[60px] fixed bottom-0 left-0 w-full flex items-center justify-between px-8 text-sm shadow-inner rounded-t-xl`}
      >
        <h1 className="font-medium">
          Total tasks:{" "}
          <span className="text-orange-600 font-bold">{tasks.length}</span>
        </h1>
        <p>
          CreatedBy-
          <a
            href="https://portfolio-website-alpha-seven-23.vercel.app/"
            className="hover:underline text-orange-600 font-semibold drop-shadow-sm"
          >
            SubhVerse
          </a>
        </p>
      </footer>

      {/* TASK MODAL */}
      <Modal
        open={open}
        footer={null}
        onCancel={handleClose}
        maskClosable={false}
        className="rounded-xl overflow-hidden"
      >
        <h1 className="text-lg font-bold mb-3 text-gray-900">➕ New Task</h1>
        <Form
          onFinish={createTask}
          form={form}
          initialValues={{ description: desc }}
        >
          <Form.Item name="title" rules={[{ required: true }]}>
            <Input placeholder="Task name" size="large" className="rounded-lg" />
          </Form.Item>
          <Form.Item name="description" rules={[{ required: true }]}>
            <Input.TextArea
              placeholder="Task description"
              rows={4}
              className="rounded-lg"
            />
          </Form.Item>
          <Form.Item name="priority" rules={[{ required: true }]}>
            <Select size="large" placeholder="Choose priority" className="rounded-lg">
              <Select.Option value="highest">Highest 🚀</Select.Option>
              <Select.Option value="medium">Medium ⚖️</Select.Option>
              <Select.Option value="lowest">Lowest 🌱</Select.Option>
            </Select>
          </Form.Item>
          <Form.Item>
            <Button
              htmlType="submit"
              type="primary"
              size="large"
              className="w-full !bg-gradient-to-r from-orange-500 to-orange-600 hover:!from-orange-600 hover:!to-orange-700 shadow-lg rounded-xl"
            >
              Submit
            </Button>
          </Form.Item>
        </Form>
      </Modal>

      {/* DOCS MODAL */}
      <Modal
        open={docsOpen}
        footer={null}
        onCancel={() => setDocsOpen(false)}
        maskClosable={true}
        className="rounded-xl overflow-hidden shadow-[0_0_30px_rgba(139,92,246,0.8)]"
      >
        <div className="p-4">
          <h1 className="text-xl font-bold text-indigo-600 mb-3">
            📖 Flowra – How it Works
          </h1>
          <ul className="list-disc ml-5 space-y-2 text-gray-700">
            <li>Add tasks with title, description, and priority.</li>
            <li>Organize tasks by priority columns (Highest, Medium, Lowest).</li>
            <li>Drag & drop to reorder tasks or move between columns.</li>
            <li>Update status: Pending → In Progress → Completed.</li>
            <li>Search tasks by name or filter by date.</li>
            <li>Switch between light/dark mode anytime.</li>
            <li>Clear all tasks with one click.</li>
          </ul>
        </div>
      </Modal>
    </div>
  );
};

// Status styles
const getStatusStyle = (status) => {
  const base = {
    borderRadius: "16px",
    backdropFilter: "blur(12px)",
    background: "rgba(255,255,255,0.08)",
  };
  switch (status) {
    case "pending":
      return {
        ...base,
        border: "2px solid #facc15",
        boxShadow: "0 0 25px #fde04755",
      };
    case "inProgress":
      return {
        ...base,
        border: "2px solid #3b82f6",
        boxShadow: "0 0 25px #60a5fa55",
      };
    case "completed":
      return {
        ...base,
        border: "2px solid #22c55e",
        boxShadow: "0 0 25px #86efac55",
      };
    default:
      return { ...base, border: "1px solid #d1d5db" };
  }
};

// Task Column
const TaskColumn = ({
  title,
  tasks,
  color,
  accent,
  emptyMsg,
  onOpen,
  deleteTask,
  updateStatus,
  darkMode,
}) => {
  const tagPreset = color === "orange" ? "orange" : color === "blue" ? "blue" : "green";

  return (
    <Droppable droppableId={title}>
      {(provided) => (
        <div
          {...provided.droppableProps}
          ref={provided.innerRef}
          className="flex flex-col"
        >
          {/* Column Header */}
          <div className="flex items-center justify-between mb-6 px-1">
            <div className="flex items-center gap-6">
              <div
                style={{ background: accent }}
                className="w-10 h-10 rounded-xl flex items-center justify-center shadow-lg shadow-orange-500/40"
              >
                <span className="text-white font-semibold">
                  {title[0].toUpperCase()}
                </span>
              </div>
              <div>
                <h3 className="text-sm font-semibold capitalize">{title}</h3>
                <p className="text-xs text-gray-500">
                  {tasks.length
                    ? `${tasks.length} task${tasks.length > 1 ? "s" : ""}`
                    : "No tasks"}
                </p>
              </div>
            </div>
            <Tag
              color={tagPreset}
              className="rounded-full px-3 py-1 font-semibold shadow-md"
            >
              {tasks.length}
            </Tag>
          </div>

          {/* Column Body */}
          <div
            className={`rounded-2xl flex-1 overflow-y-auto p-5 border backdrop-blur-2xl ${
              darkMode
                ? "bg-gray-800/40 border-gray-700 shadow-inner"
                : "bg-white/50 border-gray-200 shadow-lg"
            }`}
          >
            {tasks.length === 0 ? (
              <div className="flex flex-col items-center justify-center gap-4">
                <Empty description={emptyMsg} />
                <Button
                  type="dashed"
                  onClick={onOpen}
                  className="flex items-center gap-2 rounded-xl"
                >
                  <Plus size={14} /> Add Task
                </Button>
              </div>
            ) : (
              <div className="flex flex-col gap-4">
                {tasks.map((item, index) => (
                  <Draggable
                    key={item.id}
                    draggableId={item.id.toString()}
                    index={index}
                  >
                    {(provided, snapshot) => (
                      <div
                        ref={provided.innerRef}
                        {...provided.draggableProps}
                        {...provided.dragHandleProps}
                      >
                        <Card
                          hoverable
                          className={`mb-4 rounded-2xl transition-all duration-300 ${
                            snapshot.isDragging
                              ? "scale-105 shadow-[0_0_30px_rgba(251,146,60,0.6)]"
                              : "hover:scale-[1.02]"
                          }`}
                          style={getStatusStyle(item.status)}
                        >
                          <Card.Meta
                            title={
                              <span className="capitalize font-semibold text-base">
                                {item.title}
                              </span>
                            }
                            description={
                              <p className="capitalize text-gray-600 dark:text-gray-300">
                                {item.description}
                              </p>
                            }
                          />
                          <div className="mt-4 flex justify-between items-center">
                            <div className="flex gap-2 items-center">
                              <Tag
                                color={
                                  item.status === "pending"
                                    ? "gold"
                                    : item.status === "inProgress"
                                    ? "blue"
                                    : "green"
                                }
                                className="capitalize font-medium rounded-full px-3 py-1 shadow-sm"
                              >
                                {item.status}
                              </Tag>
                              <Popconfirm
                                title="Delete this task?"
                                onConfirm={() => deleteTask(item.id)}
                              >
                                <Tag className="!bg-rose-600 !border-rose-600 !text-white cursor-pointer rounded-md px-2 py-1 shadow-md">
                                  Delete
                                </Tag>
                              </Popconfirm>
                            </div>
                            <Select
                              size="small"
                              value={item.status}
                              onChange={(status) => updateStatus(item.id, status)}
                              className="rounded-md"
                            >
                              <Select.Option value="pending">Pending</Select.Option>
                              <Select.Option value="inProgress">
                                In Progress
                              </Select.Option>
                              <Select.Option value="completed">
                                Completed
                              </Select.Option>
                            </Select>
                          </div>
                          <p className="text-xs mt-2 text-gray-400 italic">
                            {moment(item.createdAt).format("DD MMM YYYY hh:mm A")}
                          </p>
                        </Card>
                      </div>
                    )}
                  </Draggable>
                ))}
                {provided.placeholder}
              </div>
            )}
          </div>
        </div>
      )}
    </Droppable>
  );
};

export default Flowra;
