(function () {
  const parts = window.LEARN_RUST_PARTS || {};
  window.LEARN_RUST_CHAPTERS = [
    ...(parts.part1 || []),
    ...(parts.part2 || []),
    ...(parts.part3 || []),
    ...(parts.part4 || []),
    ...(parts.part5 || []),
  ];
})();
