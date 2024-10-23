// 定义样式对象
const themes = {
    light: {
      '--test': '#FF8411',
      '--testLight': '#F9F3EA',
      '--testGradation': 'linear-gradient(270deg, #F4C62A 0%, #FF8411 100%)',
    },
    dark: {
      '--test': '#036B64',
      '--testLight': '#f2f7f7',
      '--testGradation': 'linear-gradient(90deg, #049087 0%, #3FAFA8 100%)',
    },
  };
  
  // 公共方法：根据主题对象设置CSS变量
const setThemeVariables = (theme)=> {
    const bodyStyle = window.document.getElementsByTagName('body')[0].style;
    Object.keys(theme).forEach(key => {
      bodyStyle.setProperty(key, theme[key]);
    });
}
export {
    themes,
    setThemeVariables
}
  
  