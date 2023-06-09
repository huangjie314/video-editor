import useData, { Context } from "src/hooks/useData";
import { useContext } from "react";

function A() {
  const { state, setState } = useContext(Context);
  console.log("A", state);
  const handleClickX = () => {
    setState({ x: state.x + 1, y: state.y });
  };
  return (
    <>
      <h1>A</h1>
      <div onClick={handleClickX}>x: {state.x}</div>
      <div>y: {state.y}</div>
    </>
  );
}

function B() {
  const { state, setState } = useContext(Context);
  console.log("B", state);
  const handleClickX = () => {
    setState({ x: state.x + 1, y: state.y });
  };
  return (
    <>
      <h1>B</h1>
      <div onClick={handleClickX}>x: {state.x}</div>
      <div>y: {state.y}</div>
    </>
  );
}

export default function Login() {
  const [state, setState] = useData();
  console.log(state);
  return (
    <Context.Provider value={{ state, setState }}>
      <h1>login</h1>
      <div>
        <A />
      </div>
      <div>
        <B />
      </div>
    </Context.Provider>
  );
}
