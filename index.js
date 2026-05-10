let matchList = {
   list: [],
   updateQue: [],
};

runCodeOnColumns((column, rowIndex, colIndex) => {
   column.innerText = pickNumberFromList([2, 4, 8, 16]);
   matchList[rowIndex + "x" + colIndex] = column;
   color(column);
   column.setAttribute("data-row", rowIndex);
   column.setAttribute("data-column", colIndex);

   const handleTouch = (e) => {
      if (e.type === "touchstart") {
         handleMousedown(column);
      } else if (e.type === "touchend") {
         handelMouseenter(column);
      }
   };
   column.addEventListener("touchstart", handleTouch);
   column.addEventListener("touchend", handleTouch);
   column.onmousedown = () => handleMousedown(column);
   column.onmouseenter = () => handelMouseenter(column);
});

function handleMousedown(column) {
   match(column);
   column.setAttribute("data-active", "true");
}

function handelMouseenter(column) {
   const lastColumnId = matchList.list.at(-1);
   const isSameNumber = matchList[lastColumnId]?.innerText == column.innerText;
   matchList.current = column;
   if (!matchList.list.length) return;
   if (!isSameNumber) return;
   if (!isAround(lastColumnId, columnToId(column))) return;

   const isExists = match(column);
   if (isExists) unMatch();
}

document.onmouseup = () => {
   const isCombined = combine();
   if (isCombined) moveColumns();
   clearUpdateQue();
   emptyMatchList();
   runCodeOnColumns((column) => color(column));
};

function combine() {
   if (!matchList.current?.getAttribute("data-active")) return false;
   const lastColumnId = matchList.list.at(-1);
   const lastColumn = matchList[lastColumnId];
   lastColumn.innerText = Math.pow(
      2,
      Math.log2(lastColumn.innerText) + (matchList.list.length - 1)
   );
   return true;
}

function moveColumns() {
   const newArray = [...matchList.list];
   newArray.pop();
   const filteredList = newArray.sort((a, b) => {
      const [row1] = a.split("x");
      const [row2] = b.split("x");
      return row1 > row2;
   });

   filteredList.forEach((id) => {
      const [rowIndex, columnIndex] = id.split("x");
      const { updateQue } = matchList;
      for (let index = rowIndex; index >= 0; index--) {
         const column = matchList[index + "x" + columnIndex];
         const isInQue = updateQue.includes(column);

         if (index == 0 && !isInQue) return updateQue.push(column);
         if (index == 0) return;
         if (isInQue) {
            const nextColumn = matchList[index + 1 + "x" + columnIndex];
            if (!updateQue.includes(nextColumn)) updateQue.push(nextColumn);
         }

         const id = index - 1 + "x" + columnIndex;
         column.innerText = matchList[id].innerText;
      }
   });
}

function clearUpdateQue() {
   const range = Math.log2(getMaxNumber());
   matchList.updateQue.forEach((column) => {
      const number = pickNumberFromList(getNumberList(range));
      column.innerText = number;
   });
   matchList.updateQue = [];
}

const numberList = [];
function getNumberList(range) {
   if (numberList.length - 1 >= range) {
      const returnArray = [...numberList];
      returnArray.splice(range + 1);
      returnArray.shift();
      return returnArray;
   }
   for (let index = numberList.length; index <= range; index++) {
      numberList.push(Math.pow(2, index));
   }
   const returnArray = [...numberList];
   returnArray.shift();
   return returnArray;
}

function pickNumberFromList(list) {
   let percent = 100;
   const numberWithPercent = {};
   for (let index = 0; index < list.length; index++) {
      const number = list[index];
      const toAdd = percent / list.length;
      percent -= toAdd;
      for (const num in numberWithPercent) {
         numberWithPercent[num] += toAdd;
         percent -= toAdd;
      }
      numberWithPercent[number] = toAdd;
   }

   for (const num in numberWithPercent) numberWithPercent[num] = Math.round(numberWithPercent[num]);
   const randomNumber = Math.round(Math.random() * (100 - 1) + 1);
   let stackedNumber = 0;
   let returnNumber = null;
   for (const number in numberWithPercent) {
      stackedNumber += numberWithPercent[number];
      if (stackedNumber >= randomNumber) {
         returnNumber = number;
         break;
      }
   }
   return returnNumber;
}

function getMaxNumber() {
   let number = 0;
   runCodeOnColumns((column) => {
      if (+column.innerText > +number) number = column.innerText;
   });
   return number;
}

function runCodeOnColumns(callBack) {
   let rows = document.querySelectorAll(".row");
   rows.forEach((row, rowIndex) => {
      let columns = row.querySelectorAll(".column");

      columns.forEach((column, colIndex) => {
         callBack(column, rowIndex, colIndex, row);
      });
   });
}

function isColumn(column) {
   return column.getAttribute("data-row") && column.getAttribute("data-column");
}

function match(column) {
   const id = columnToId(column);
   if (matchList.list.includes(id)) return true;
   column.setAttribute("data-active", "true");
   matchList.list.push(id);
   return false;
}

function unMatch() {
   const column = matchList[matchList.list.pop()];
   column.removeAttribute("data-active");
}

function columnToId(column) {
   return column.getAttribute("data-row") + "x" + column.getAttribute("data-column");
}

function isAround(id1, id2) {
   const [row1, col1] = id1.split("x");
   const [row2, col2] = id2.split("x");
   // squaring to get rid of negative value
   const rowRes = Math.pow(row1 - row2, 2);
   const colRes = Math.pow(col1 - col2, 2);
   return (rowRes == 1 || rowRes == 0) && (colRes == 1 || colRes == 0);
}

function emptyMatchList() {
   const length = matchList.list.length;
   for (let _ = 0; _ < length; _++) unMatch();
}

function color(column) {
   const value = Math.log2(column.innerText);
   column.style.backgroundColor = `hsl(${200 + value * 23}, 100%, 85%)`;
}
