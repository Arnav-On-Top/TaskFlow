import { createCliRenderer } from "@opentui/core"
import { createRoot, useKeyboard, useRenderer } from "@opentui/react"
import { useState } from "react"
type Task = {
  text: string
  completed: boolean
  priority: string
  dueDate: string
}
function App() {
  const renderer = useRenderer()
  const [value, setValue] = useState("")
  const [searchText, setSearchText] = useState("")
  const [tasks, setTasks] = useState<Task[]>([])
  useKeyboard((key) => {
    if (key.name === "escape") {
      renderer.destroy()
    }
  })
  function handleCommand() {
    const command = value.trim()
    const parts = command.split(" ")
    if (command === "") {
      return
    }
    if (
      !command.startsWith("done ") &&
      !command.startsWith("undo ") &&
      !command.startsWith("delete ") &&
      !command.startsWith("edit ") &&
      !command.startsWith("priority ") &&
      !command.startsWith("date ") &&
      command !== "clear completed" &&
      command !== "delete all" &&
      command !== "search" &&
      !command.startsWith("search ")
    ) {
      const newTask: Task = {
        text: command,
        completed: false,
        priority: "Medium",
        dueDate: "",
      }
      setTasks([...tasks, newTask])
      setValue("")
      return
    }
    if (command.startsWith("done ")) {
      const number = Number(parts[1] || "")
      const index = number - 1
      if (number > 0 && number <= tasks.length) {
        const newTasks = [...tasks]
        const task = newTasks[index]
        if (task) {
          task.completed = true
          setTasks(newTasks)
        }
      }
      setValue("")
      return
    }
    if (command.startsWith("undo ")) {
      const number = Number(parts[1] || "")
      const index = number - 1
      if (number > 0 && number <= tasks.length) {
        const newTasks = [...tasks]
        const task = newTasks[index]
        if (task) {
          task.completed = false
          setTasks(newTasks)
        }
      }
      setValue("")
      return
    }
    if (command.startsWith("delete ") && command !== "delete all") {
      const number = Number(parts[1] || "")
      if (number > 0 && number <= tasks.length) {
        const newTasks = [...tasks]
        newTasks.splice(number - 1, 1)
        setTasks(newTasks)
      }
      setValue("")
      return
    }
    if (command.startsWith("edit ")) {
      const number = Number(parts[1] || "")
      const index = number - 1
      const newText = command
        .slice(("edit " + (parts[1] || "")).length)
        .trim()
      if (number > 0 && number <= tasks.length && newText !== "") {
        const newTasks = [...tasks]
        const task = newTasks[index]
        if (task) {
          task.text = newText
          setTasks(newTasks)
        }
      }
      setValue("")
      return
    }
    if (command.startsWith("priority ")) {
      const number = Number(parts[1] || "")
      const priority = (parts[2] || "").toLowerCase()
      const index = number - 1
      if (
        number > 0 &&
        number <= tasks.length &&
        (priority === "high" || priority === "medium" || priority === "low")
      ) {
        const newTasks = [...tasks]
        const task = newTasks[index]
        if (task) {
          task.priority =
            priority.charAt(0).toUpperCase() + priority.slice(1)
          setTasks(newTasks)
        }
      }
      setValue("")
      return
    }
    if (command.startsWith("date ")) {
      const number = Number(parts[1] || "")
      const dueDate = parts[2] || ""
      const index = number - 1
      if (
        number > 0 &&
        number <= tasks.length &&
        /^\d{4}-\d{2}-\d{2}$/.test(dueDate)
      ) {
        const newTasks = [...tasks]
        const task = newTasks[index]
        if (task) {
          task.dueDate = dueDate
          setTasks(newTasks)
        }
      }
      setValue("")
      return
    }
    if (command === "clear completed") {
      const newTasks = tasks.filter((task) => !task.completed)
      setTasks(newTasks)
      setValue("")
      return
    }
    if (command === "delete all") {
      setTasks([])
      setSearchText("")
      setValue("")
      return
    }
    if (command === "search" || command.startsWith("search ")) {
      const search = command.slice(6).trim()
      setSearchText(search)
      setValue("")
      return
    }
    setValue("")
  }
  const completedTasks = tasks.filter((task) => task.completed).length
  const remainingTasks = tasks.filter((task) => !task.completed).length
  return (
    <scrollbox
      flexGrow={1}
      flexBasis={0}
      scrollY={true}
    >
      <box
        flexGrow={1}
        padding={1}
        gap={1}
        flexDirection="column"
      >
        <box
          borderStyle="rounded"
          padding={1}
          gap={0}
          flexDirection="column"
        >
          <text>TaskFlow</text>
          <text>Terminal Task Manager</text>
        </box>
        <box
          borderStyle="rounded"
          padding={1}
          gap={1}
          flexDirection="column"
        >
          <text>Add task / command</text>
          <input
            placeholder="Type a task or command..."
            value={value}
            onInput={setValue}
            onSubmit={handleCommand}
            focused
          />
        </box>
        <box
          borderStyle="rounded"
          padding={1}
          gap={1}
          flexDirection="column"
        >
          <text>Your tasks</text>

          {tasks.length === 0 && (
            <text>No tasks yet. Add your first task above!</text>
          )}

          {tasks
            .filter((task) =>
              task.text.toLowerCase().includes(searchText.toLowerCase())
            )
            .map((task, index) => (
              <text key={index}>
                {tasks.indexOf(task) + 1}. {task.completed ? "[x]" : "[ ]"}{" "}
                {task.text}
                {" | Priority: " + task.priority}
                {" | Due: " + (task.dueDate || "None")}
              </text>
            ))}
          {searchText !== "" && (
            <text>
              Search: {searchText} | Type search to clear the search
            </text>
          )}
        </box>
        <box
          borderStyle="rounded"
          padding={1}
          gap={1}
          flexDirection="column"
        >
          <text>Statistics</text>
          <text>Total tasks: {tasks.length}</text>
          <text>Completed: {completedTasks}</text>
          <text>Remaining: {remainingTasks}</text>
        </box>
        <box
          borderStyle="rounded"
          padding={1}
          gap={0}
          flexDirection="column"
        >
          <text>Commands</text>
          <text>done 1 - Complete task 1</text>
          <text>undo 1 - Undo completion</text>
          <text>edit 1 New name - Edit task 1</text>
          <text>delete 1 - Delete task 1</text>
          <text>priority 1 high - Set priority</text>
          <text>date 1 2026-12-05 - Set due date</text>
          <text>clear completed - Remove completed tasks</text>
          <text>delete all - Remove all tasks</text>
          <text>search assignment - Search tasks</text>
          <text>search - Clear search</text>
          <text>Esc - Exit</text>
        </box>
      </box>
    </scrollbox>
  )
}
const renderer = await createCliRenderer()
createRoot(renderer).render(<App />)