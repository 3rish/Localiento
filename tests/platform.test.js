import { test, expect } from 'bun:test';
import { readFileSync } from 'node:fs';
import vm from 'node:vm';

const html = readFileSync(new URL('../vendor/campus-map-builder/builder/index.html', import.meta.url), 'utf8');
const script = html.match(/<script>([\s\S]+)<\/script>/)[1].replace(/\binit\(\);\s*$/, '');
const source = readFileSync(new URL('../data/sarmiento.scene.json', import.meta.url), 'utf8');
function evaluate(body) {
  return JSON.parse(vm.runInNewContext(script + '\nJSON.stringify((() => {' + body + '})())', { source }));
}

test('legacy platforms keep their stairs and have no canopy by default', () => {
  const result = evaluate(`
    const input = JSON.parse(source);
    const original = input.structures.find(s => s.id === 'platform-1');
    delete original.roof; delete original.postHeight; delete original.postSize;
    const scene = parseSceneText(JSON.stringify(input));
    const platform = scene.structures.find(s => s.id === 'platform-1');
    const exported = JSON.parse(serializeScene(scene)).structures.find(s => s.id === platform.id);
    return { roof: platform.roof, hasRoofField: 'roof' in exported,
      stairs: exported.stairs, expectedStairs: original.stairs,
      top: structureTopZ(platform), height: platform.height,
      roofShapes: buildStructureShapes(scene.projection, platform, {}).filter(s => s.structurePart === 'roof').length };
  `);
  expect(result.roof).toBe('none');
  expect(result.hasRoofField).toBe(false);
  expect(result.stairs).toEqual(result.expectedStairs);
  expect(result.top).toBe(result.height);
  expect(result.roofShapes).toBe(0);
});

test('roofed platform round-trips its canopy and renders deck, stairs, posts, and roof in four views', () => {
  const result = evaluate(`
    const scene = parseSceneText(source);
    const platform = scene.structures.find(s => s.id === 'platform-1');
    const exported = JSON.parse(serializeScene(scene)).structures.find(s => s.id === platform.id);
    const reparsed = parseSceneText(serializeScene(scene)).structures.find(s => s.id === platform.id);
    const pivot = sceneViewPivot(scene);
    return { exported, reparsed, top: structureTopZ(platform), views: VIEW_DIRECTIONS.map(({value}) => {
      const cfg = rotatedProjection(scene.projection, pivot.x, pivot.y, value);
      const shapes = buildStructureShapes(cfg, platform, {});
      return { roof: shapes.filter(s => s.structurePart === 'roof').length,
        post: shapes.filter(s => s.structurePart === 'post').length,
        step: shapes.filter(s => s.structurePart === 'step').length,
        ownersMatch: shapes.every(s => s.structureId === platform.id) };
    }) };
  `);
  expect(result.exported.roof).toBe('flat');
  expect(result.reparsed.roof).toBe('flat');
  expect(result.reparsed.postHeight).toBe(result.exported.postHeight);
  expect(result.reparsed.postSize).toBe(result.exported.postSize);
  expect(result.reparsed.stairs).toEqual(result.exported.stairs);
  expect(result.top).toBeCloseTo(result.exported.height + result.exported.postHeight + 1.2);
  expect(result.views).toHaveLength(4);
  for (const view of result.views) {
    expect(view.roof).toBeGreaterThan(0);
    expect(view.post).toBeGreaterThan(0);
    expect(view.step).toBeGreaterThan(0);
    expect(view.ownersMatch).toBe(true);
  }
});

test('platform import rejects invalid roof styles and post dimensions', () => {
  for (const fields of [{ roof: 'pyramid' }, { postHeight: -1 }, { postHeight: '14' }, { postSize: 100 }]) {
    expect(() => evaluate(`
      const input = JSON.parse(source);
      Object.assign(input.structures.find(s => s.id === 'platform-1'), ${JSON.stringify(fields)});
      parseSceneText(JSON.stringify(input));
      return true;
    `)).toThrow();
  }
});
